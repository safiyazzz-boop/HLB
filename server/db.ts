// Placeholder db functions - implement based on your actual schema
export async function getDb() {
  return null;
}

export async function upsertUser(userId: string, email: string, name: string) {
  return { id: userId, email, name };
}

export async function getUserByOpenId(openId: string) {
  return null;
}
