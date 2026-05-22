import { redirect } from 'next/navigation';

// Root page redirects directly to the main login screen
export default function RootPage() {
  redirect('/login');
}
