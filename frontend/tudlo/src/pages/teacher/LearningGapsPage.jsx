import { LearningGapsView } from '@/features/learning-gaps/LearningGapsView.jsx'

// Route wrapper for Learning Gaps; forwards all props (including `data`) to LearningGapsView
export default function LearningGapsPage(props) {
  return <LearningGapsView {...props} />
}
