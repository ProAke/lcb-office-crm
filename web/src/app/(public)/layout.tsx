import PublicSiteLayout from '@/components/PublicSiteLayout';
export const dynamic = 'force-dynamic';
export default function PublicLayout({ children }: { children: React.ReactNode }) { return <PublicSiteLayout>{children}</PublicSiteLayout>; }
