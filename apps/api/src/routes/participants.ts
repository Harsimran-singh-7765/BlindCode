import express from 'express'
import Contest, { ContestStatusEnum } from '../models/Contest'
import Problem from '../models/Problem'
import { protect, AuthRequest } from '../middleware/auth'
import { getIo } from '../socket'

const router = express.Router({ mergeParams: true })

// Local load-simulation hooks. Disabled unless SIMULATOR_KEY is configured.
// These never accept traffic without the private shared key.
router.post('/simulation/seed', async (req: express.Request<ContestParams>, res) => {
  const key = process.env.SIMULATOR_KEY
  if (!key || req.header('x-simulator-key') !== key) return res.status(404).json({ message: 'Not found' })
  try {
    const { teams } = req.body
    if (!Array.isArray(teams) || teams.length > 1000) return res.status(400).json({ message: 'teams must be an array of at most 1000' })
    const contest = await Contest.findOne({ contestCode: req.params.contestId })
    if (!contest) return res.status(404).json({ message: 'Contest not found' })
    if (contest.status !== ContestStatusEnum.running) return res.status(409).json({ message: 'Start the contest before simulation' })
    const rows = teams.map((t: any) => ({ name: String(t.name), password: String(t.password), members: t.members || [], status: 'online' }))
    const result = await Contest.findOneAndUpdate({ _id: contest._id }, { $push: { participants: { $each: rows } } }, { new: true })
    const inserted = result!.participants.slice(-rows.length).map((p: any) => ({ _id: p._id, name: p.name }))
    try { getIo().to(`admin_${contest.contestCode}`).emit('participant_update') } catch {}
    res.status(201).json({ participants: inserted })
  } catch (error) { console.error(error); res.status(500).json({ message: 'Simulation seed failed' }) }
})

router.delete('/simulation/seed', async (req: express.Request<ContestParams>, res) => {
  const key = process.env.SIMULATOR_KEY
  if (!key || req.header('x-simulator-key') !== key) return res.status(404).json({ message: 'Not found' })
  try {
    const { participantIds } = req.body
    if (!Array.isArray(participantIds) || participantIds.length > 1000) return res.status(400).json({ message: 'participantIds must be an array' })
    const contest = await Contest.findOneAndUpdate({ contestCode: req.params.contestId }, { $pull: { participants: { _id: { $in: participantIds } } } })
    if (!contest) return res.status(404).json({ message: 'Contest not found' })
    try { getIo().to(`admin_${contest.contestCode}`).emit('participant_update') } catch {}
    res.json({ removed: participantIds.length })
  } catch (error) { console.error(error); res.status(500).json({ message: 'Simulation cleanup failed' }) }
})

type ContestParams = { contestId: string }

// GET /contests/:contestId/participants
// Protected — admin only
router.get('/participants', protect, async (req: AuthRequest, res) => {
  try {
    const { contestId } = req.params as ContestParams
    const contest = await Contest.findOne({
      contestCode: contestId,
      adminId: req.adminId
    }).populate('participants.currentProblemId', 'title difficulty')

    if (!contest) {
      res.status(404).json({ message: 'Contest not found' })
      return
    }

    res.json(contest.participants)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /contests/:contestId/leaderboard
// PUBLIC — For Desktop App Live Rankings
router.get('/leaderboard', async (req: express.Request<ContestParams>, res) => {
  try {
    const { contestId } = req.params

    const contest = await Contest.findOne({ contestCode: contestId })

    if (!contest) {
      res.status(404).json({ message: 'Contest not found' })
      return
    }

    // Extract participants and map them to remove sensitive data (passwords, enrollments)
    const safeLeaderboard = contest.participants
      .map((p: any) => ({
        _id: p._id,
        name: p.name,
        score: p.score || 0,
        status: p.status || 'idle',
        reveals: p.reveals || 0,
        wrongSubmissions: p.wrongSubmissions || 0,
        lastActive: p.lastActive,
        currentProblemId: p.currentProblemId,
        solvedProblemIds: p.solvedProblemIds || [] // Ensures the UI spheres work
      }))
      .sort((a: any, b: any) => {
        // 1. Score-based ranking (Highest first)
        if (b.score !== a.score) return b.score - a.score;

        // 2. Time-based ranking (Lowest/Earliest first)
        const timeA = a.lastSubmitTime ? new Date(a.lastSubmitTime).getTime() : Number.MAX_SAFE_INTEGER;
        const timeB = b.lastSubmitTime ? new Date(b.lastSubmitTime).getTime() : Number.MAX_SAFE_INTEGER;
        if (timeA !== timeB) return timeA - timeB;

        // 3. Absolute fallback (Alphabetical order so ranks NEVER clash)
        const nameA = a.name ? a.name.toLowerCase() : "";
        const nameB = b.name ? b.name.toLowerCase() : "";
        return nameA.localeCompare(nameB);
      })

    res.status(200).json(safeLeaderboard)
  } catch (error) {
    console.error("Leaderboard fetch error:", error)
    res.status(500).json({ message: 'Server error while fetching leaderboard' })
  }
})

// POST /join (Public User Login)
router.post('/join', async (req: express.Request<ContestParams>, res) => {
  try {
    const { contestId } = req.params
    const { name, password } = req.body

    if (!name || !name.trim()) {
      res.status(400).json({ message: 'Team name is required' })
      return
    }

    const contest = await Contest.findOne({ contestCode: contestId })
    if (!contest) {
      res.status(404).json({ message: 'Contest not found' })
      return
    }

    if (contest.status === ContestStatusEnum.ended) {
      res.status(400).json({ message: 'Contest has already ended' })
      return
    }

    const teamName = name.trim().toLowerCase()

    // Check for duplicate team name in same contest (case-insensitive)
    const existing = contest.participants.find((p: any) => p.name.toLowerCase() === teamName)

    if (!existing) {
      res.status(400).json({ message: 'Team not found in this contest. Make sure your instructor added you and check for typos.' })
      return
    }

    if (existing.password !== password) {
      res.status(401).json({ message: 'Invalid password' })
      return
    }

    // Update status to online
    await Contest.updateOne(
      { contestCode: contestId, 'participants._id': existing._id },
      { $set: { 'participants.$.status': 'online' } }
    )

    res.status(200).json({
      participantId: existing._id,
      name: existing.name,
      joinedAt: existing.joinedAt,
      score: existing.score || 0,
      solvedProblemIds: existing.solvedProblemIds || []
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
})

// POST / (Admin add single team)
router.post('/', protect, async (req: AuthRequest & express.Request<ContestParams>, res) => {
  try {
    const { contestId } = req.params
    const { name, password, members } = req.body

    if (!name || !name.trim()) {
      res.status(400).json({ message: 'Team name is required' })
      return
    }

    const contest = await Contest.findOne({ contestCode: contestId, adminId: req.adminId })
    if (!contest) {
      res.status(404).json({ message: 'Contest not found' })
      return
    }

    const teamName = name.trim().toLowerCase()
    const existing = contest.participants.find((p: any) => p.name.toLowerCase() === teamName)

    if (existing) {
      res.status(400).json({ message: 'Team already exists' })
      return
    }

    const newParticipant = {
      name: name.trim(),
      password: password,
      members: members || [],
      status: 'unjoined',
      solvedProblemIds: []
    }

    const updatedContest = await Contest.findOneAndUpdate(
      { contestCode: contestId },
      { $push: { participants: newParticipant } },
      { returnDocument: 'after' }
    )

    const newlyAdded = updatedContest!.participants[updatedContest!.participants.length - 1]

    res.status(201).json({
      participantId: newlyAdded._id,
      name: newlyAdded.name,
      joinedAt: newlyAdded.joinedAt
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /bulk — Admin batch import
router.post('/bulk', protect, async (req: AuthRequest & express.Request<ContestParams>, res) => {
  try {
    const { contestId } = req.params
    const teams = req.body.teams || []

    if (!Array.isArray(teams)) {
      res.status(400).json({ message: 'Invalid payload expected teams array' })
      return
    }

    const contest = await Contest.findOne({
      contestCode: contestId,
      adminId: req.adminId
    })

    if (!contest) {
      res.status(404).json({ message: 'Contest not found' })
      return
    }

    const created: any[] = []
    const success: { team: string }[] = []
    const failed: { team: string; reason: string }[] = []

    for (const t of teams) {
      if (!t.name || !t.password || !t.members || t.members.length === 0) {
        failed.push({ team: String(t.name || 'Unknown'), reason: 'Missing required fields' })
        continue
      }

      const teamName = String(t.name).trim()
      const existing = contest.participants.find((p: any) => p.name.toLowerCase() === teamName.toLowerCase())

      if (existing) {
        failed.push({ team: teamName, reason: 'Team already exists' })
        continue
      }

      const newParticipant = {
        name: teamName,
        password: t.password,
        members: t.members,
        status: 'unjoined',
        solvedProblemIds: []
      }

      created.push(newParticipant)
      contest.participants.push(newParticipant as any) // update local ref
      success.push({ team: teamName })
    }

    if (created.length > 0) {
      await Contest.updateOne(
        { contestCode: contestId },
        { $push: { participants: { $each: created } } }
      )
    }

    res.status(201).json({ success, failed })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /participants/:participantId/heartbeat
router.post('/participants/:participantId/heartbeat', async (req: express.Request<{ contestId: string; participantId: string }>, res) => {
  try {
    const { contestId, participantId } = req.params;
    const { status, compiles, wrongSubmissions, reveals, currentProblemId } = req.body;
    const set: Record<string, unknown> = { 'participants.$.lastActive': new Date() };
    if (status) set['participants.$.status'] = status;
    if (typeof compiles === 'number') set['participants.$.compiles'] = compiles;
    if (typeof wrongSubmissions === 'number') set['participants.$.wrongSubmissions'] = wrongSubmissions;
    if (typeof reveals === 'number') set['participants.$.reveals'] = reveals;
    if (currentProblemId) set['participants.$.currentProblemId'] = currentProblemId;
    const result = await Contest.updateOne({ contestCode: contestId, 'participants._id': participantId }, { $set: set });
    if (!result.matchedCount) return res.status(404).json({ message: 'Contest or participant not found' });
    try { getIo().to(`admin_${contestId}`).emit('participant_update') } catch {}
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});


// POST /participants/:participantId/submit
router.post('/participants/:participantId/submit', async (req: express.Request<{ contestId: string; participantId: string }>, res) => {
  try {
    const { contestId, participantId } = req.params;
    const { passed, peeks = 0, problemId } = req.body;
    if (typeof passed !== 'boolean') return res.status(400).json({ message: 'passed must be boolean' });
    const contest = await Contest.findOne({ contestCode: contestId }, { problemIds: 1 }).lean();
    if (!contest) return res.status(404).json({ message: 'Contest not found' });
    const participant = await Contest.findOne({ contestCode: contestId, 'participants._id': participantId }, { 'participants.$': 1 }).lean();
    const current = participant?.participants?.[0] as any;
    if (!current) return res.status(404).json({ message: 'Participant not found' });
    const targetId = problemId || current.currentProblemId;
    if (!targetId) return res.status(400).json({ message: 'No problem context found' });
    if (!contest.problemIds.some((id: any) => String(id) === String(targetId))) return res.status(400).json({ message: 'Problem is not in this contest' });

    // One atomic update scoped to this participant. No stale full-contest document save.
    const stat = current.problemStats?.find((s: any) => String(s.problemId) === String(targetId));
    const oldPeeks = stat?.reveals || 0;
    const newPeeks = Math.max(oldPeeks, Number.isFinite(Number(peeks)) ? Number(peeks) : 0);
    const revealPenalty = (newPeeks - oldPeeks) * 5;
    let scoreDelta = -revealPenalty - (passed ? 0 : 15);
    let newlySolved = false;
    if (passed && !(current.solvedProblemIds || []).some((id: any) => String(id) === String(targetId))) {
      const problem = await Problem.findById(targetId, { points: 1, difficulty: 1 }).lean();
      if (!problem) return res.status(404).json({ message: 'Problem not found' });
      scoreDelta += problem.points || ({ Easy: 100, Medium: 200, Hard: 300 } as Record<string, number>)[String(problem.difficulty)] || 0;
      newlySolved = true;
    }
    const update: Record<string, any> = {
      $set: { 'participants.$.status': passed ? 'submitted' : 'coding', 'participants.$.lastActive': new Date(), ...(passed ? { 'participants.$.lastSubmitTime': new Date() } : {}) },
      $inc: { 'participants.$.score': scoreDelta, ...(!passed ? { 'participants.$.wrongSubmissions': 1 } : {}) },
    };
    if (stat) update.$max = { 'participants.$.problemStats.$[stat].reveals': newPeeks };
    if (newlySolved) update.$addToSet = { 'participants.$.solvedProblemIds': targetId };
    if (!stat) update.$push = { 'participants.$.problemStats': { problemId: targetId, reveals: newPeeks, wrongSubmissions: passed ? 0 : 1 } };
    else if (!passed) update.$inc['participants.$.problemStats.$[stat].wrongSubmissions'] = 1;
    const options = stat ? { arrayFilters: [{ 'stat.problemId': targetId }], returnDocument: 'after' as const } : { returnDocument: 'after' as const };
    const updated = await Contest.updateOne({ contestCode: contestId, 'participants._id': participantId }, update, options as any);
    if (!updated.matchedCount) return res.status(404).json({ message: 'Participant not found' });
    const fresh = await Contest.findOne({ contestCode: contestId, 'participants._id': participantId }, { 'participants.$.score': 1 }).lean();
    const score = (fresh?.participants?.[0] as any)?.score || 0;
    try {
      getIo().to(`admin_${contestId}`).emit('participant_update');
      getIo().to(`contest_${contestId}`).emit('participant_update');
    } catch {}
    res.json({ success: true, passed, scoreEarned: Math.max(0, score), isAccepted: passed });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});
export default router
