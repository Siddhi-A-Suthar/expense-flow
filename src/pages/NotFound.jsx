import { EmptyState, card } from '../components/common/ui';
export default function NotFound() {
  return <div className={card}><EmptyState title="Page not found" hint="This address doesn't exist." action={{ to: '/', label: 'Go to dashboard' }} /></div>;
}
