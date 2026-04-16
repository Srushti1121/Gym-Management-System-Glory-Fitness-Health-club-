'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { fetchAllMemberReviews } from '@/lib/dashboard-data';

function formatDate(value) {
  if (!value) return 'Unknown date';
  if (typeof value.toDate === 'function') return value.toDate().toLocaleDateString();
  if (typeof value.seconds === 'number') return new Date(value.seconds * 1000).toLocaleDateString();
  return new Date(value).toLocaleDateString();
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadReviews() {
      try {
        const items = await fetchAllMemberReviews();
        if (active) {
          setReviews(items || []);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadReviews();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-primary">Member Reviews</p>
            <h1 className="mt-3 text-3xl font-bold">Read More Member Experiences</h1>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              All submitted reviews from members are displayed here so you can see authentic gym feedback.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/">Back to Home</Link>
          </Button>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-border bg-card p-12 text-center text-muted-foreground">
            Loading reviews...
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-12 text-center text-muted-foreground">
            No reviews available yet.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {reviews.map((review) => (
              <Card key={review.id} className="bg-card border-border">
                <CardHeader>
                  <CardTitle>{review.memberName || review.createdByName || 'Member'}</CardTitle>
                  <CardDescription>{review.createdByName ? `Submitted by ${review.createdByName}` : 'Member review'}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">{review.reviewText}</p>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{review.rating ? `Rating: ${review.rating}/5` : 'Rating: 5/5'}</span>
                    <span>{formatDate(review.createdAt)}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
