
export const publicMediaSelect = {
    id: true,
    type: true,
    mimeType: true,
    bucket: true,
    storagePath: true,
    title: true,
    altText: true,
    width: true,
    height: true,
    sizeBytes: true,
    isPublic: true,
    deletedAt: true
};


// ==========================================
// BUILD PUBLIC STORAGE URL
// ==========================================

export function getPublicMediaUrl(media) {

    if (
        !media ||
        !media.isPublic ||
        media.deletedAt
    ) {
        return null;
    }

    const supabaseUrl = process.env.SUPABASE_URL;

    if (!supabaseUrl) {
        return null;
    }

    if (!media.bucket || !media.storagePath) {
        return null;
    }

    const segments = media.storagePath.split("/");

    if (
        segments.some(
            segment =>
                !segment ||
                segment === "." ||
                segment === ".."
        )
    ) {
        return null;
    }

    const baseUrl = new URL(supabaseUrl);

    if (baseUrl.protocol !== "https:") {
        return null;
    }

    const bucket = encodeURIComponent(media.bucket);

    const storagePath = segments
        .map(segment => encodeURIComponent(segment))
        .join("/");

    return `${baseUrl.origin}/storage/v1/object/public/${bucket}/${storagePath}`;

}


// ==========================================
// SERIALIZE PUBLIC MEDIA
// ==========================================

export function serializePublicMedia(media) {

    const url = getPublicMediaUrl(media);

    if (!url) {
        return null;
    }

    return {
        id: media.id,
        type: media.type,
        mimeType: media.mimeType,
        url,
        title: media.title,
        altText: media.altText,
        width: media.width,
        height: media.height,

        sizeBytes:
            media.sizeBytes == null
                ? null
                : media.sizeBytes.toString()
    };

}
