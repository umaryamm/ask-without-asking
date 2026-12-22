import { Compass } from 'lucide-react';
import { usePageTitle } from '../components/layout/PageHeader';
import { ButtonLink } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';

export function NotFoundPage() {
  usePageTitle('Page not found');
  return (
    <div className="container-narrow py-20">
      <h1 className="sr-only">Page not found</h1>
      <EmptyState
        icon={<Compass className="size-6" />}
        title="This page does not exist"
        actions={
          <>
            <ButtonLink to="/" variant="secondary">Go to the home page</ButtonLink>
            <ButtonLink to="/find-help">Find help</ButtonLink>
          </>
        }
      >
        The link may be mistyped or out of date. Nothing you entered has been lost.
      </EmptyState>
    </div>
  );
}
