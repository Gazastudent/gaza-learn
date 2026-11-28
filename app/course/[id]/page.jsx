import CourseClient from './client';

export function generateStaticParams() {
  return [{ id: 'tawjihi-math' }, { id: 'tawjihi-arabic' }];
}

export default function Course({ params }) {
  return <CourseClient id={params.id} />;
}
