type CookieInitWithLegacy = Omit<CookieInit, "expires"> & {
	maxAge?: number;
};

function setDocumentCookie({
	name,
	value,
	path = "/",
	maxAge,
	sameSite = "lax",
}: CookieInitWithLegacy) {
	let cookie = `${name}=${encodeURIComponent(value)}; Path=${path}; SameSite=${sameSite}`;

	if (typeof maxAge === "number") {
		cookie += `; Max-Age=${maxAge}`;
	}

	if (window.location.protocol === "https:") {
		cookie += "; Secure";
	}

	// oxlint-disable-next-line unicorn/no-document-cookie
	document.cookie = cookie;
}

export async function cookieStoreSet(options: CookieInitWithLegacy) {
	// WebKit accepts secure Cookie Store writes on localhost but omits them over HTTP.
	if (window.location.protocol !== "https:" || !("cookieStore" in window)) {
		setDocumentCookie(options);
		return;
	}

	const { name, value, path = "/", maxAge, sameSite = "lax" } = options;

	try {
		await window.cookieStore.set({
			name,
			value,
			path,
			expires: typeof maxAge === "number" ? Date.now() + maxAge * 1000 : null,
			sameSite,
		});
	} catch {
		setDocumentCookie(options);
	}
}
