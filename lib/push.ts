import webpush from 'web-push'
import { supabase } from './supabase'

webpush.setVapidDetails(
  `mailto:${process.env.VAPID_EMAIL}`,
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
)

export async function sendPushToAll(title: string, body: string, url?: string) {
  const { data: subs } = await supabase.from('push_subscriptions').select('*')
  if (!subs?.length) return

  const payload = JSON.stringify({ title, body, url })

  await Promise.allSettled(
    subs.map((row) =>
      webpush
        .sendNotification(row.subscription as webpush.PushSubscription, payload)
        .catch(async (err) => {
          // remove stale subscriptions
          if (err.statusCode === 410) {
            await supabase.from('push_subscriptions').delete().eq('id', row.id)
          }
        })
    )
  )
}
