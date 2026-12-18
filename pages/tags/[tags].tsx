import { GetServerSidePropsContext } from "next";
import Head from "next/head";
import MixedArticleDisplay from "../../components/MixedArticleDisplay";
import { get_articles_by_query } from "../../db";
import styles from "../../styles/Tags.module.css";
import { ReceivedArticle } from "../../ts_types/db_types";
import { generateMetaTags } from "../../utils/generateMetaTags";

interface Props {
    articles: ReceivedArticle[];
    tag: string;
    slug: string;
}

function Tags_Component(props: Props) {
    const meta_url = `https://stuyspec.com/tags/${props.slug}`;
    return (
        <>
            <Head>{generateMetaTags(props.tag, props.tag, meta_url)}
                
            </Head>
            <main id={styles.main}>
                <div id={styles.title_bar}>
                    <h1>
                        {props.tag}
                    </h1>
                </div>
                <MixedArticleDisplay 
                articles={props.articles} 
                display_department
                 />
            </main>
        </>
    );
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // tedious way to have it return cleanly

export async function getServerSideProps(context: GetServerSidePropsContext) {
    const rawTag = String(context.params?.tags ?? ""); // actual tag
    const slug = String(context.params?.tags ?? "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); // slugify the tag

    if (rawTag !== slug) { return { redirect: { destination: `/tags/${slug}` } }; }

    const words = slug.split("-").map(escapeRegex); // dissects the slug, escapes special chars
    const sep = "[^a-zA-Z0-9]+"; // special chars thatll be filtered
    const finalText = `^[^a-zA-Z0-9]*${words.join(sep)}[^a-zA-Z0-9]*$`; //puts tgth, regex derived from slug so db can find articles w that tag

    let articles = await get_articles_by_query({ tags: { $regex: finalText, $options: "i" } }, 75);
    articles = JSON.parse(JSON.stringify(articles));

    if (articles.length > 0) {
        const tag = articles[0].tags.trim();
        return { props: { 
            articles, 
            tag, 
            slug } };
    } else {
        return {
             notFound: true
             };
    }
}

export default Tags_Component;