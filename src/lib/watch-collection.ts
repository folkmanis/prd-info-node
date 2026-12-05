import { ChangeStreamDocument, Collection, Document } from 'mongodb';
import { Observable, share } from 'rxjs';

export function watchCollectionChanges<T extends Document>(
  collection: Collection<T>,
  pipeline: Record<string, any>[] = [],
): Observable<ChangeStreamDocument<T>> {
  const obs$ = new Observable<ChangeStreamDocument<T>>((subscriber) => {
    const stream = collection.watch(pipeline, {
      fullDocument: 'updateLookup',
    });

    let cancelled = false;

    (async () => {
      try {
        for await (const change of stream) {
          if (cancelled) {
            break;
          }
          subscriber.next(change);
        }

        subscriber.complete();
      } catch (error) {
        subscriber.error(error);
      }
    })();

    return () => {
      cancelled = true;
      void stream.close();
    };
  });
  return obs$.pipe(
    share({
      resetOnRefCountZero: true,
      resetOnComplete: true,
      resetOnError: true,
    }),
  );
}
