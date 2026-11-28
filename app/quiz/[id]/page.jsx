import QuizClient from './client';

export function generateStaticParams() {
  return [{ id: 'math-l1-quiz' }, { id: 'math-l2-quiz' }, { id: 'arabic-l1-quiz' }];
}

export default function Quiz({ params }) {
  return <QuizClient id={params.id} />;
}
