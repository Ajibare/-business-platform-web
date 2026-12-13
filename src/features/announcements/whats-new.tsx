'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Megaphone, Pin } from 'lucide-react';
import { apiFetch } from '@/services/api';
import { Announcement } from '@/types/api';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionLoader } from '@/components/ui/loading';
import { PageHeader } from '@/components/ui/page-header';

function formatDate(value: string | null) {
  if (!value) return null;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

export function WhatsNew() {
  const queryClient = useQueryClient();
  const announcements = useQuery<Announcement[]>({
    queryKey: ['announcements', 'list'],
    meta: { errorMessage: 'Unable to load announcements.' },
    queryFn: () => apiFetch<Announcement[]>('/announcements?limit=50'),
    refetchOnWindowFocus: true,
  });

  const markRead = useMutation({
    meta: { silent: true },
    mutationFn: (id: string) =>
      apiFetch(`/announcements/${id}/read`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="What's new"
        description="Product updates, maintenance notices and messages from the Pharmacy Stock Intelligence team."
      />

      {announcements.isError ? (
        <Alert tone="danger" title="Announcements could not be loaded">
          {(announcements.error as Error).message}
        </Alert>
      ) : null}

      {announcements.isLoading ? <SectionLoader label="Loading announcements…" /> : null}

      {!announcements.isLoading && !announcements.isError ? (
        announcements.data && announcements.data.length > 0 ? (
          <div className="space-y-4">
            {announcements.data.map((announcement) => (
              <Card
                key={announcement.id}
                className={
                  announcement.isRead
                    ? 'p-5'
                    : 'border-primary-200 bg-primary-50/40 p-5'
                }
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {announcement.isPinned ? (
                        <Badge status="warning">
                          <Pin className="mr-1 h-3 w-3" aria-hidden="true" />
                          Pinned
                        </Badge>
                      ) : null}
                      {!announcement.isRead ? <Badge status="info">New</Badge> : null}
                    </div>
                    <h2 className="mt-2 text-lg font-semibold text-ink">
                      {announcement.title}
                    </h2>
                    <p className="text-xs text-slate">
                      {formatDate(announcement.publishAt ?? announcement.createdAt)}
                    </p>
                  </div>
                  {announcement.isRead ? (
                    <span className="inline-flex items-center gap-1 text-xs text-slate">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Read
                    </span>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => markRead.mutate(announcement.id)}
                      disabled={markRead.isPending}
                    >
                      Mark as read
                    </Button>
                  )}
                </div>
                <div className="mt-4 whitespace-pre-line text-sm leading-6 text-ink">
                  {announcement.body}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Megaphone}
            title="No announcements yet"
            description="Product updates and important notices will appear here."
          />
        )
      ) : null}
    </div>
  );
}
