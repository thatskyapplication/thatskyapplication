import type { T3 } from "@devvit/web/shared";

export function postIdWithoutPrefix(postId: T3) {
	return postId.replace("t3_", "");
}

export function withTimeout<T>(promise: Promise<T>, milliseconds: number, message: string) {
	return Promise.race([
		promise,
		new Promise<never>((_, reject) => {
			setTimeout(() => {
				reject(new Error(message));
			}, milliseconds);
		}),
	]);
}
