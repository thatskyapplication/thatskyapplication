import { GetObjectCommand, NoSuchKey } from "@aws-sdk/client-s3";
import S3Client from "~/s3-client.server.js";

export async function bucketObject(bucket: string, key: string) {
	const object = await S3Client.send(new GetObjectCommand({ Bucket: bucket, Key: key })).catch(
		(error: unknown) => {
			if (error instanceof NoSuchKey) {
				return null;
			}

			throw error;
		},
	);

	if (!object?.Body) {
		throw new Response(null, { status: 404 });
	}

	return { body: object.Body, contentType: object.ContentType };
}

export async function bucketObjectResponse(bucket: string, key: string, cacheControl: string) {
	const { body, contentType } = await bucketObject(bucket, key);
	const headers = new Headers({ "Cache-Control": cacheControl });

	if (contentType) {
		headers.set("Content-Type", contentType);
	}

	return new Response(body.transformToWebStream(), { headers });
}
