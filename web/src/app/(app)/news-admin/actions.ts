"use server";
import { getSession } from '@/lib/session';
import { getPool } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { encodeNewsHtml } from '@/lib/news-content';

export async function saveNews(form: FormData) {
 const user = await getSession(); if (!user || user.role !== 'admin' || user.bootstrap) throw new Error('Unauthorized');
 const title=String(form.get('title') || '').trim(), content=encodeNewsHtml(String(form.get('content') || '')), date=String(form.get('event_date') || ''), id=Number(form.get('id') || 0), published=form.get('published') === 'on' ? 1 : 0;
 if (!title || title.length>255 || !content || !Number.isSafeInteger(id) || id<0 || (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date+'T00:00:00Z')) || new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date))) throw new Error('ข้อมูลไม่ถูกต้อง');
 if(id) await getPool().execute('UPDATE crm_news SET title=?, content=?, event_date=?, published=? WHERE id=?',[title,content,date || null,published,id]);
 else await getPool().execute('INSERT INTO crm_news (title,content,event_date,published) VALUES (?,?,?,?)',[title,content,date || null,published]);
 revalidatePath('/news'); revalidatePath('/news-admin'); redirect('/news-admin');
}

export async function deleteNews(form: FormData) {
 const {canDeleteNews} = await import('@/lib/news-delete');
 const id = canDeleteNews(await getSession(), form.get('id'));
 if (id === null) throw new Error('Unauthorized or invalid request');
 await getPool().execute('DELETE FROM crm_news WHERE id=?', [id]);
 revalidatePath('/news'); revalidatePath('/news-admin'); redirect('/news-admin');
}
