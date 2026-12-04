import ReceiptViewer from './receipt-viewer';
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ReceiptViewer id={id} />;
}
