import { Link } from 'react-router';
import { Icon } from './Icon.jsx';

export function CreateEventLink() {
  return (
    <Link to="/events/new" className="button button-primary">
      <Icon name="plus" />
      Create event
    </Link>
  );
}
