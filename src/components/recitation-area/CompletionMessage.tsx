import { Trophy } from 'lucide-react';
import Card from '../ui/Card';

interface CompletionMessageProps {
  poemTitle: string;
  versesCount: number;
}

export function CompletionMessage({ poemTitle, versesCount }: CompletionMessageProps) {
  return (
    <Card className="w-full bg-success-50 border border-success-200">
      <div className="flex flex-col items-center text-center space-y-4">
        <div className="rounded-full bg-success-100 p-3">
          <Trophy className="w-8 h-8 text-success-600" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-serif font-semibold text-success-800">
            Félicitations !
          </h2>
          <p className="text-success-700">
            Vous avez parfaitement récité la fable
          </p>
          <p className="text-lg font-serif text-success-900 font-medium">
            « {poemTitle} »
          </p>
          <p className="text-success-700 tabular-nums">
            {versesCount} vers récités avec succès
          </p>
        </div>
      </div>
    </Card>
  );
}
