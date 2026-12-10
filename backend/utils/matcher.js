// Rule-based, explainable matching (Table 4.2). Weights are demonstration values.
const WEIGHTS = { skills: 50, interests: 20, jobType: 15, location: 10, education: 5 };

const norm = (s) => String(s || '').trim().toLowerCase();

function scoreJob(user, job) {
  const reasons = [];
  const jobSkills = (job.skills || []).map(norm);
  const mine = (user.skills || []).map(norm);

  // Skills 50%: share of the job's required skills the student has
  const matched = jobSkills.filter((s) => mine.includes(s));
  const skillsScore = jobSkills.length ? matched.length / jobSkills.length : 0;
  if (matched.length) reasons.push(`Skills: ${matched.join(', ')}`);

  // Interests 20%: any student interest found in the track or title
  const hay = norm(`${job.track} ${job.title}`);
  const interestScore = (user.interests || []).some((i) => i && hay.includes(norm(i))) ? 1 : 0;
  if (interestScore) reasons.push(`Interest in ${job.track}`);

  // Job type 15%
  const typeScore = !user.preferredType || user.preferredType === job.type ? 1 : 0;
  if (user.preferredType && typeScore) reasons.push(`${job.type} preferred`);

  // Location / remote 10%
  const loc = norm(user.preferredLocation);
  const locScore = !loc ? (job.remote ? 1 : 0.5) : job.remote || norm(job.location).includes(loc) ? 1 : 0;
  if (loc && locScore) reasons.push(job.remote ? 'Remote available' : `Location: ${job.location}`);

  // Education relevance 5%: computer-related qualification
  const eduScore = /bca|bsc|b\.?tech|mca|computer|cs|it/i.test(user.qualification || 'BCA') ? 1 : 0;

  const total =
    skillsScore * WEIGHTS.skills +
    interestScore * WEIGHTS.interests +
    typeScore * WEIGHTS.jobType +
    locScore * WEIGHTS.location +
    eduScore * WEIGHTS.education;

  return { score: Math.round(total), reasons, skillMatches: matched.length };
}

// Jobs with at least one matching skill, best first
function matchJobs(user, jobs) {
  return jobs
    .map((job) => ({ job, ...scoreJob(user, job) }))
    .filter((m) => m.skillMatches > 0)
    .sort((a, b) => b.score - a.score);
}

module.exports = { WEIGHTS, scoreJob, matchJobs };
