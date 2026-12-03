import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

const permissionKeys = [
  'brand.view', 'brand.settings', 'catalog.view', 'catalog.manage',
  'bookings.view', 'bookings.manage', 'reports.view', 'team.manage',
] as const;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const authHeader = req.headers.get('Authorization') ?? '';
    const token = authHeader.replace(/^Bearer\s+/i, '');
    if (!token) return json({ error: 'يجب تسجيل الدخول أولاً.' }, 401);

    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await authClient.auth.getUser(token);
    if (authError || !authData.user) return json({ error: 'جلسة الدخول غير صالحة.' }, 401);

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: adminRow, error: adminError } = await admin
      .from('platform_admins').select('user_id')
      .eq('user_id', authData.user.id).maybeSingle();
    if (adminError || !adminRow) return json({ error: 'هذه العملية متاحة لمدير المنصة فقط.' }, 403);

    const body = await req.json();
    const action = String(body.action ?? '');
    const brandId = String(body.brand_id ?? '');
    if (!brandId) return json({ error: 'يجب تحديد البراند.' }, 400);

    if (action === 'list') {
      const [{ data: memberships, error: membersError }, { data: usersData, error: usersError }] = await Promise.all([
        admin.from('brand_members')
          .select('id,brand_id,user_id,role,permissions,is_active,created_at')
          .eq('brand_id', brandId).order('created_at', { ascending: false }),
        admin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      ]);
      if (membersError) throw membersError;
      if (usersError) throw usersError;
      const userMap = new Map((usersData.users ?? []).map((user) => [user.id, user]));
      return json({
        users: (memberships ?? []).map((member) => {
          const authUser = userMap.get(member.user_id);
          return {
            ...member,
            email: authUser?.email ?? '',
            email_confirmed: Boolean(authUser?.email_confirmed_at),
            last_sign_in_at: authUser?.last_sign_in_at ?? null,
          };
        }),
      });
    }

    if (action === 'invite') {
      const email = String(body.email ?? '').trim().toLowerCase();
      const fullName = String(body.full_name ?? '').trim();
      const role = String(body.role ?? 'viewer');
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return json({ error: 'اكتب بريد Gmail أو بريد إلكتروني صحيح.' }, 400);
      }
      if (!['owner', 'admin', 'editor', 'viewer'].includes(role)) {
        return json({ error: 'الدور المحدد غير صحيح.' }, 400);
      }
      const permissions = Object.fromEntries(permissionKeys.map((key) => [key, Boolean(body.permissions?.[key])]));
      const { data: usersData, error: listError } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (listError) throw listError;
      let targetUser = (usersData.users ?? []).find((user) => user.email?.toLowerCase() === email);
      let invitationSent = false;

      if (!targetUser) {
        const siteUrl = Deno.env.get('SITE_URL') ?? req.headers.get('origin') ?? 'http://localhost:5173';
        const { data: inviteData, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
          data: { full_name: fullName },
          redirectTo: `${siteUrl.replace(/\/$/, '')}/#/admin`,
        });
        if (inviteError) throw inviteError;
        targetUser = inviteData.user;
        invitationSent = true;
      }

      const { error: memberError } = await admin.from('brand_members').upsert({
        brand_id: brandId,
        user_id: targetUser.id,
        role,
        permissions,
        is_active: true,
      }, { onConflict: 'brand_id,user_id' });
      if (memberError) throw memberError;
      return json({ success: true, invitation_sent: invitationSent, email, user_id: targetUser.id });
    }

    if (action === 'update') {
      const userId = String(body.user_id ?? '');
      const role = String(body.role ?? 'viewer');
      if (!userId || !['owner', 'admin', 'editor', 'viewer'].includes(role)) {
        return json({ error: 'بيانات المستخدم أو الدور غير صحيحة.' }, 400);
      }
      const permissions = Object.fromEntries(permissionKeys.map((key) => [key, Boolean(body.permissions?.[key])]));
      const { error: updateError } = await admin.from('brand_members')
        .update({ role, permissions, is_active: Boolean(body.is_active) })
        .eq('brand_id', brandId).eq('user_id', userId);
      if (updateError) throw updateError;
      return json({ success: true });
    }

    if (action === 'resend') {
      const email = String(body.email ?? '').trim().toLowerCase();
      const { error: resendError } = await admin.auth.admin.resend({ type: 'invite', email });
      if (resendError) throw resendError;
      return json({ success: true });
    }

    return json({ error: 'العملية المطلوبة غير معروفة.' }, 400);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : 'حدث خطأ غير متوقع.' }, 400);
  }
});
