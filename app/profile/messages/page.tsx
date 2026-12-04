import { Messenger } from '@/app/dashboard/message/messenger';

export default function ProfileMessagesPage() {
  return (
    <div className="bg-muted/30 min-h-[calc(100dvh-4rem)] p-2 sm:p-4">
      <Messenger />
    </div>
  );
}
