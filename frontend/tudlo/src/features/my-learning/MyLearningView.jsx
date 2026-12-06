import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth.js'
import { myProgressService } from '@/services/myProgressService.js'
import { activityService } from '@/services/activityService.js'
import { assessmentService } from '@/services/assessmentService.js'

// Changes the subject bar color based on the student's average.
const barColor = (average) => {
  if (average >= 80) return 'bg-teal-700'
  if (average >= 60) return 'bg-teal-500'
  return 'bg-orange-400'
}

// Changes a score text color.
// Low scores are red and the highest result is shown in teal.
const scoreColor = (percent, best) => {
  if (percent < 60) return 'text-red-600'
  if (percent === best) return 'text-teal-700'
  return 'text-slate-900'
}

// ---------------------------------------
// MY LEARNING VIEW
// ---------------------------------------
// WHAT IT DOES:
// - Displays the logged-in student's learning progress.
// - Calculates subject averages and overall average.
// - Shows subjects that need review.
// - Shows the student's assessment scores.
//
// HOW IT WORKS:
// 1. useAuth() gets the currently logged-in student.
// 2. myProgressService gets the student's average for each subject.
// 3. activityService gets the student's completed assessment activities.
// 4. assessmentService gets the maximum score for each assessment item.
// 5. React state stores the loaded data and updates the page automatically.
export function MyLearningView() {
  // Get the logged-in student's information.
  const { user } = useAuth()
  // rows stores progress averages for each subject.
  const [rows, setRows] = useState(null)
  // error stores a message if progress data cannot be loaded.
  const [error, setError] = useState('')
  // scoreCard stores assessment scores for the selected subject.
  const [scoreCard, setScoreCard] = useState(null)
  // latestWin stores the student's newest score used for the win section.
  const [latestWin, setLatestWin] = useState(null)

  // This effect loads the student's progress from the backend.
  // It runs again only when the logged-in student ID changes.
  //
  // STEPS:
  // 1. Check if the student ID exists.
  // 2. Call myProgressService.getByStudent().
  // 3. Store the returned rows in "rows".
  // 4. Store an error message if the request fails.
  // Run once after the page loads, and again if the student ID changes.
  // It asks myProgressService for this student's subject averages.
  useEffect(() => {
    if (!user?.userIdNumber) return
    myProgressService.getByStudent(user.userIdNumber)
      .then(setRows)
      .catch((err) => setError(err.message))
  }, [user?.userIdNumber])

  // This effect loads the student's assessment score card.
  //
  // STEPS:
  // 1. Wait until subject progress rows are available.
  // 2. Get all completed activities for the student.
  // 3. Find the weakest subject that has recorded activities.
  // 4. Get the maximum score of each assessment in that subject.
  // 5. Calculate each score percentage: earned score / maximum score * 100.
  // 6. Store the latest assessment as "latestWin".
  // Run after the subject progress rows are available.
  // It finds the weakest subject that has activities and loads its assessment scores.
  useEffect(() => {
    if (!rows?.length || !user?.userIdNumber) return

    activityService.getByStudent(user.userIdNumber)
      .then(async (activities) => {
        // Create a set of subject names that have student activities.
        const hasScores = new Set(activities.map((a) => a.subjectName))
        // Sort subjects from lowest average to highest.
        // Select the weakest subject that contains recorded activities.
        const target = [...rows]
          .sort((a, b) => a.subjectAverage - b.subjectAverage)
          .find((row) => hasScores.has(row.subjectName))

        if (!target) {
          setScoreCard({ subject: '', scores: [] })
          return
        }

        const assessments = await assessmentService.getBySubject(target.subjectName, target.classSection)
        // Convert assessment items into maximum-score values.
        const maxByItem = Object.fromEntries(assessments.map((a) => [a.assessmentItem, a.maxScore]))

        // Keep only activities that belong to the target subject
        // and match an assessment item with a known maximum score.
        const subjectActivities = activities
          .filter((a) => a.subjectName === target.subjectName && maxByItem[a.activityName])
          .map((a) => ({
            label: a.activityName,
            score: a.score,
            maxScore: maxByItem[a.activityName],
            percent: (a.score / maxByItem[a.activityName]) * 100,
            createdAt: a.createdAt
          }))

        setScoreCard({
          subject: target.subjectName,
          scores: subjectActivities,
        })

        // Find the latest activity score and display it as the student's latest win.
        if (subjectActivities.length > 0) {
          const sorted = [...subjectActivities].sort((a, b) => {
            const dateA = new Date(a.createdAt || 0).getTime()
            const dateB = new Date(b.createdAt || 0).getTime()
            return dateB - dateA
          })
          const latest = sorted[0]
          if (latest) {
            setLatestWin({
              assessment: latest.label,
              subject: target.subjectName,
              score: latest.score,
              maxScore: latest.maxScore,
              note: `(${latest.percent.toFixed(1)}%)`
            })
          }
        }
      })
      .catch(() => setScoreCard({ subject: '', scores: [] }))
  }, [rows, user?.userIdNumber])

  // Stop and show an error if the progress request failed.
  if (error) return <p className="text-sm text-red-600">{error}</p>
  // Stop and show a loading message until progress data arrives.
  if (!rows) return <p className="text-sm text-slate-500">Loading your progress…</p>

  const topics = rows.map((row) => ({
    name: row.subjectName,
    average: Math.round(row.subjectAverage),
  }))
  // -------------------------------------------------
  // LEARNING CALCULATIONS
  // -------------------------------------------------
  // strongest:
  // - Sorts subjects from highest to lowest average.
  // - Displays the first subject as the strongest subject.
  //
  // focusTopics:
  // - Filters subjects whose average is below 60%.
  //
  // bestPercent:
  // - Finds the student's highest assessment percentage.
  //
  // reviewList:
  // - Shows subjects below 80%.
  // - Uses high priority for averages below 60%.
  // - Uses medium priority for averages from 60% to 79%.
  //
  // overallAverage:
  // - Adds every subject average and divides by the number of subjects.
  // Find the subject with the highest average.
  const strongest = [...topics].sort((a, b) => b.average - a.average)[0]
  // Find subjects below 60% that need focus.
  const focusTopics = topics.filter((t) => t.average < 60)
  const scores = scoreCard?.scores ?? []
  // Find the highest percentage score among the displayed assessments.
  const bestPercent = scores.length
    ? Math.max(...scores.map((s) => (s.score / s.maxScore) * 100))
    : 0
  // Build a sorted list of subjects that need review.
  // Subjects below 60% have high priority; the rest have medium priority.
  const reviewList = rows
    .filter((row) => row.subjectAverage < 80)
    .sort((a, b) => a.subjectAverage - b.subjectAverage)
    .map((row) => ({
      name: row.subjectName,
      average: Math.round(row.subjectAverage),
      completed: row.completedAssessments,
      total: row.totalAssessments,
      priority: row.subjectAverage < 60 ? 'High priority' : 'Medium priority',
    }))
  // Calculate the average across all subject averages.
  const overallAverage = rows.length
    ? Math.round(rows.reduce((sum, row) => sum + row.subjectAverage, 0) / rows.length)
    : 0

  return (
    <div className="space-y-6">
      {/* Page title and a short description. */}
      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-teal-700">
          My learning
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">
          Your progress, {user?.firstName ?? user?.fullName?.split(' ')[0] ?? 'there'}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          See what's going well and where a little more practice can help.
        </p>
      </div>

      {/* Overall average and latest score summary card. */}
      <div className="grid overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-[260px_1fr]">
        <div className="border-b border-slate-200 p-5 sm:border-b-0 sm:border-r sm:p-8">
          <p className="text-[10px] font-medium uppercase tracking-widest text-slate-500">
            Overall average
          </p>
          <p className="mt-6 text-5xl font-semibold text-teal-700">
            {overallAverage}%
          </p>
          <p className="mt-3 text-xs text-slate-500">
            Across {topics.length} subjects
          </p>
        </div>

        {latestWin && (
          <div className="p-5 sm:p-8">
            <p className="text-[10px] font-medium uppercase tracking-widest text-slate-500">
              Your latest win
            </p>
            <p className="mt-5 text-xl text-slate-900">
              Your {latestWin.assessment} in {latestWin.subject} is your latest result.
            </p>
            <p className="mt-3 text-xs text-slate-500">
              You scored {latestWin.score}/{latestWin.maxScore}, {latestWin.note}
            </p>
          </div>
        )}
      </div>

      {/* Bar chart showing the student's average in every subject. */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900">Performance by Subject</h2>
          <p className="text-sm text-slate-500">Your current average in each subject</p>
        </div>

        <div className="p-6">
          <div className="flex">
            <div className="flex h-56 flex-col justify-between pr-3 pt-6 text-xs text-slate-500">
              <span>100%</span>
              <span>75%</span>
              <span>50%</span>
              <span>25%</span>
              <span>0%</span>
            </div>

            <div className="flex-1">
              <div className="flex h-56 items-end gap-6 border-b border-slate-200 pt-6">
                {topics.map((topic) => (
                  <div
                    key={topic.name}
                    className="flex h-full flex-1 flex-col items-center justify-end"
                  >
                    <span className="mb-1 text-sm font-semibold text-slate-900">
                      {topic.average}%
                    </span>
                    <div
                      className={`w-12 rounded-t ${barColor(topic.average)}`}
                      style={{ height: `${topic.average}%` }}
                    />
                  </div>
                ))}
              </div>

              <div className="mt-2 flex gap-6">
                {topics.map((topic) => (
                  <p key={topic.name} className="flex-1 text-center text-xs text-slate-500">
                    {topic.name}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Color legend and strongest/focus subject summary. */}
      <div className="flex flex-wrap items-center gap-6 border-t border-slate-200 px-6 py-4 text-xs text-slate-500">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-teal-700" /> Strong 80% and up
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-teal-500" /> On track 60-79%
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-orange-400" /> Needs focus under 60%
        </span>
        <div className="sm:ml-auto">
          <p>Strongest: {strongest?.name ?? 'None'}</p>
          <p>Focus area: {focusTopics.map((t) => t.name).join(' and ') || 'None'}</p>
        </div>
      </div>

      {/* List of subjects below 80%, sorted by the lowest average first. */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Subjects to review</h2>

        <div className="mt-4 divide-y divide-slate-200">
          {reviewList.map((topic, index) => {
            const isHigh = topic.priority === 'High priority'

            return (
              <div
                key={topic.name}
                className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="font-medium text-slate-900">
                    {String(index + 1).padStart(2, '0')} {topic.name}
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    {topic.completed}/{topic.total} assessments completed
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span
                    className={`text-xl font-semibold ${
                      isHigh ? 'text-red-600' : 'text-slate-900'
                    }`}
                  >
                    {topic.average}%
                  </span>
                  <span
                    className={`rounded-full px-4 py-1 text-xs ${
                      isHigh
                        ? 'bg-red-50 text-red-600'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {topic.priority}
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {reviewList.length === 0 && (
          <p className="mt-4 text-sm text-slate-500">Nothing to review. Great work!</p>
        )}
      </section>

      {/* Individual assessment scores from the student's weakest subject. */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">
          {scoreCard?.subject ? `Scores behind ${scoreCard.subject}` : 'Your scores'}
        </h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {scores.map((item) => {
            const percent = (item.score / item.maxScore) * 100
            const color = scoreColor(percent, bestPercent)

            return (
              <div key={item.label} className="rounded-lg bg-slate-50 px-4 py-3 text-center">
                <p className={`text-xs ${color}`}>{item.label}</p>
                <p className={`text-sm font-semibold ${color}`}>
                  {item.score}/{item.maxScore}
                </p>
              </div>
            )
          })}
        </div>

        {scores.length === 0 && (
          <p className="mt-4 text-sm text-slate-500">No scores recorded yet.</p>
        )}
      </section>

      {latestWin && (
        <section className="flex flex-col items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-6">
          <div className="flex items-center gap-4">
            <svg
              className="h-5 w-5 shrink-0 text-teal-700"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>

            <div>
              <p className="font-medium text-teal-700">Support from your teacher</p>
              <p className="mt-1 text-sm text-slate-500">
                Your teacher can see subjects where you're below 60% and will reach out with extra help.
              </p>
            </div>
          </div>

          <p className="pl-9 text-2xl font-semibold text-teal-700 sm:pl-0">
            {((latestWin.score / latestWin.maxScore) * 100).toFixed(1)}%
          </p>
        </section>
      )}
    </div>
  )
}