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
    if (adminError) throw adminError;
    const isPlatformAdmin = Boolean(adminRow);

    const body = await req.json();
    const action = String(body.action ?? '');
    const brandId = String(body.brand_id ?? '');

    // Platform admins can inspect and manage a user's access across all brands.
    if (action === 'list_user_brands' || action === 'sync_user_brands') {
      if (!isPlatformAdmin) return json({ error: 'هذه العملية متاحة لمدير المنصة فقط.' }, 403);
      const userId = String(body.user_id ?? '');
      if (!userId) return json({ error: 'يجب تحديد المستخدم.' }, 400);

      if (action === 'list_user_brands') {
        const { data: memberships, error: membershipsError } = await admin
          .from('brand_members')
          .select('brand_id,role,permissions,is_active')
          .eq('user_id', userId);
        if (membershipsError) throw membershipsError;
        return json({ memberships: memberships ?? [] });
      }

      const selectedIds = Array.isArray(body.brand_ids)
        ? [...new Set(body.brand_ids.map((id: unknown) => String(id)).filter(Boolean))]
        : [];
      const role = String(body.role ?? 'viewer');
      if (!['owner', 'admin', 'editor', 'viewer'].includes(role)) {
        return json({ error: 'الدور المحدد غير صحيح.' }, 400);
      }
      const permissions = Object.fromEntries(
        permissionKeys.map((key) => [key, body.permissions?.[key] === true]),
      );
      const { data: existing, error: existingError } = await admin
        .from('brand_members')
        .select('brand_id')
        .eq('user_id', userId);
      if (existingError) throw existingError;
      const existingIds = new Set((existing ?? []).map((row) => row.brand_id));
      const toRemove = [...existingIds].filter((id) => !selectedIds.includes(id));
      if (toRemove.length) {
        const { error: removeError } = await admin.from('brand_members')
          .delete().eq('user_id', userId).in('brand_id', toRemove);
        if (removeError) throw removeError;
      }
      const toAdd = selectedIds.filter((id) => !existingIds.has(id));
      if (toAdd.length) {
        const { error: addError } = await admin.from('brand_members').insert(
          toAdd.map((id) => ({ brand_id: id, user_id: userId, role, permissions, is_active: true })),
        );
        if (addError) throw addError;
      }
      return json({ success: true, assigned_count: selectedIds.length, added_count: toAdd.length, removed_count: toRemove.length });
    }

    if (!brandId) return json({ error: 'يجب تحديد البراند.' }, 400);

    const siteUrl = (Deno.env.get('SITE_URL') ?? 'https://onestop-9za.pages.dev').replace(/\/$/, '');
    const redirectTo = `${siteUrl}/auth/callback`;

    let actorPermissions: Record<string, boolean> = {};
    if (!isPlatformAdmin) {
      const { data: actorMembership, error: actorError } = await admin
        .from('brand_members')
        .select('permissions,is_active')
        .eq('brand_id', brandId)
        .eq('user_id', authData.user.id)
        .maybeSingle();
      if (actorError) throw actorError;
      actorPermissions = (actorMembership?.permissions ?? {}) as Record<string, boolean>;
      if (!actorMembership?.is_active || actorPermissions['team.manage'] !== true) {
        return json({ error: 'ليس لديك صلاحية إدارة فريق هذا البراند.' }, 403);
      }
    }

    const parsePermissions = () => Object.fromEntries(
      permissionKeys.map((key) => [key, body.permissions?.[key] === true]),
    ) as Record<string, boolean>;

    const ensureAssignablePermissions = (permissions: Record<string, boolean>) => {
      if (isPlatformAdmin) return true;
      if (permissionKeys.some((key) => permissions[key] && actorPermissions[key] !== true)) return false;
      return true;
    };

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
      const memberUserIds = [...new Set((memberships ?? []).map((member) => member.user_id))];
      const { data: allMemberships, error: allMembershipsError } = memberUserIds.length
        ? await admin.from('brand_members').select('user_id,brand_id,permissions,is_active').in('user_id', memberUserIds)
        : { data: [], error: null };
      if (allMembershipsError) throw allMembershipsError;
      const accessSummary = new Map<string, { brandCount: number; permissionCount: number }>();
      for (const membership of allMemberships ?? []) {
        const current = accessSummary.get(membership.user_id) ?? { brandCount: 0, permissionCount: 0 };
        if (membership.is_active) current.brandCount += 1;
        current.permissionCount += permissionKeys.filter((key) => membership.permissions?.[key] === true).length;
        accessSummary.set(membership.user_id, current);
      }
      return json({
        users: (memberships ?? []).map((member) => {
          const authUser = userMap.get(member.user_id);
          const summary = accessSummary.get(member.user_id) ?? { brandCount: 0, permissionCount: 0 };
          return {
            ...member,
            email: authUser?.email ?? '',
            email_confirmed: Boolean(authUser?.email_confirmed_at),
            last_sign_in_at: authUser?.last_sign_in_at ?? null,
            brand_access_count: summary.brandCount,
            total_permission_count: summary.permissionCount,
            current_brand_permission_count: permissionKeys.filter((key) => member.permissions?.[key] === true).length,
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
      const permissions = parsePermissions();
      if (!isPlatformAdmin && !['viewer', 'editor'].includes(role)) {
        return json({ error: 'يمكن لمدير البراند دعوة محرر أو مشاهد فقط.' }, 403);
      }
      if (!ensureAssignablePermissions(permissions)) {
        return json({ error: 'لا يمكنك منح صلاحية لا تملكها.' }, 403);
      }
      const { data: usersData, error: listError } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (listError) throw listError;
      let targetUser = (usersData.users ?? []).find((user) => user.email?.toLowerCase() === email);
      let invitationSent = false;

      if (!targetUser) {
        const { data: inviteData, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
          data: { full_name: fullName },
          redirectTo,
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
      if (!isPlatformAdmin && userId === authData.user.id) {
        return json({ error: 'لا يمكنك تعديل صلاحيات حسابك بنفسك.' }, 403);
      }
      const { data: targetMembership, error: targetError } = await admin
        .from('brand_members')
        .select('role')
        .eq('brand_id', brandId)
        .eq('user_id', userId)
        .maybeSingle();
      if (targetError) throw targetError;
      if (!targetMembership) return json({ error: 'عضوية المستخدم غير موجودة في هذا البراند.' }, 404);
      if (!isPlatformAdmin && (
        ['owner', 'admin'].includes(targetMembership.role) ||
        !['viewer', 'editor'].includes(role)
      )) {
        return json({ error: 'لا يمكنك تعديل حساب مالك أو مدير البراند.' }, 403);
      }
      const permissions = parsePermissions();
      if (!ensureAssignablePermissions(permissions)) {
        return json({ error: 'لا يمكنك منح صلاحية لا تملكها.' }, 403);
      }
      const { error: updateError } = await admin.from('brand_members')
        .update({ role, permissions, is_active: Boolean(body.is_active) })
        .eq('brand_id', brandId).eq('user_id', userId);
      if (updateError) throw updateError;
      return json({ success: true });
    }

    if (action === 'remove') {
      const userId = String(body.user_id ?? '');
      if (!userId) return json({ error: 'يجب تحديد المستخدم المطلوب إزالته.' }, 400);
      if (!isPlatformAdmin && userId === authData.user.id) {
        return json({ error: 'لا يمكنك إزالة حسابك بنفسك.' }, 403);
      }
      const { data: targetMembership, error: targetError } = await admin
        .from('brand_members')
        .select('role')
        .eq('brand_id', brandId)
        .eq('user_id', userId)
        .maybeSingle();
      if (targetError) throw targetError;
      if (!targetMembership) return json({ error: 'المستخدم غير مرتبط بهذا البراند.' }, 404);
      if (!isPlatformAdmin && ['owner', 'admin'].includes(targetMembership.role)) {
        return json({ error: 'لا يمكنك إزالة مالك أو مدير البراند.' }, 403);
      }
      const { error: deleteError } = await admin.from('brand_members')
        .delete().eq('brand_id', brandId).eq('user_id', userId);
      if (deleteError) throw deleteError;
      return json({ success: true, removed_from_brand_only: true });
    }

    if (action === 'resend') {
      const email = String(body.email ?? '').trim().toLowerCase();
      if (!email) return json({ error: 'البريد الإلكتروني غير صحيح.' }, 400);

      const { data: usersData, error: usersError } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (usersError) throw usersError;
      const targetUser = (usersData.users ?? []).find((user) => user.email?.toLowerCase() === email);
      if (!targetUser) return json({ error: 'المستخدم غير موجود في النظام.' }, 404);

      const { data: membership, error: membershipError } = await admin
        .from('brand_members').select('user_id')
        .eq('brand_id', brandId).eq('user_id', targetUser.id).maybeSingle();
      if (membershipError) throw membershipError;
      if (!membership) return json({ error: 'المستخدم غير مرتبط بهذا البراند.' }, 403);

      const emailClient = createClient(supabaseUrl, anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });

      if (!targetUser.email_confirmed_at) {
        // Supabase JS v2 exposes resend() on auth, not auth.admin.
        // The supported resend type for an existing unconfirmed email is signup.
        const { error: resendError } = await emailClient.auth.resend({
          type: 'signup',
          email,
          options: { emailRedirectTo: redirectTo },
        });
        if (resendError) throw resendError;
        return json({ success: true, method: 'signup_confirmation' });
      }
      const { error: magicLinkError } = await emailClient.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: redirectTo, shouldCreateUser: false },
      });
      if (magicLinkError) throw magicLinkError;
      return json({ success: true, method: 'magic_link' });
    }

    return json({ error: 'العملية المطلوبة غير معروفة.' }, 400);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : 'حدث خطأ غير متوقع.' }, 400);
  }
});
