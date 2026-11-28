import LessonClient from './client';

export function generateStaticParams() {
  return [{ id: 'math-l1' }, { id: 'math-l2' }, { id: 'arabic-l1' }];
}

export default function Lesson({ params }) {
  return <LessonClient id={params.id} />;
}
