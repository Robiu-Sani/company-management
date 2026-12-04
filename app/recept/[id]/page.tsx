import ReceiptViewer from './receipt-viewer';

// The root PWA registration reads usePathname; receipt IDs are only known at request time.
export const instant = false;

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ReceiptViewer id={id} />;
}
