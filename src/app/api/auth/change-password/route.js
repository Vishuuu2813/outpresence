import { handler, success, readJson, badRequest, notFound } from '@/lib/http.js';
import { requireUser } from '@/lib/auth.js';
import { User } from '@/models/User.js';

export const PUT = handler(async (request) => {
  const actor = await requireUser(request);

  const { currentPassword, newPassword } = await readJson(request);
  if (!newPassword || String(newPassword).length < 6) {
    throw badRequest('New password must be at least 6 characters long.');
  }

  const user = await User.findById(actor._id).select('+password');
  if (!user) throw notFound('User account not found.');

  if (currentPassword) {
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) throw badRequest('Current password does not match.');
  }

  user.password = newPassword;
  await user.save();

  return success(null, { message: 'Password changed successfully.' });
});
