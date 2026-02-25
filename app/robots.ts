import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: "*",
                allow: "/",
                disallow: ["/api/", "/admin/", "/my-page/"],
            },
        ],
        sitemap: "https://saju-doctor-next-build.vercel.app/sitemap.xml",
    };
}
