import type { paths } from '@openapi';

type SignIn = paths['/api/v1/auth/signin']['post'];
type Me = paths['/api/v1/me']['get'];

export type LoginPayload = SignIn['requestBody']['content']['application/json'];
export type TokenResponse = SignIn['responses']['200']['content']['application/json'];
export type UserInfoResponse = Me['responses']['200']['content']['application/json'];
