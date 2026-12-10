import { getSession } from '@/lib/session';
import { notFound } from 'next/navigation';
import PromotionForm from '../PromotionForm';
export const dynamic = 'force-dynamic';
export default async function NewPromotion() {const user=await getSession(); if(user?.role !== 'admin' || user.bootstrap) notFound(); return <div className="mx-auto max-w-4xl space-y-4"><h1 className="text-xl font-semibold">เพิ่มโปรโมชั่น</h1><PromotionForm /></div>;}
