import { NextPageContext } from "next";
import Head from "next/head";
import MixedArticleDisplay from "../../components/MixedArticleDisplay";
import { get_articles_by_query } from "../../db";
import styles from "../../styles/Tags.module.css";
import { ReceivedArticle } from "../../ts_types/db_types";
import { generateMetaTags } from "../../utils/generateMetaTags";

interface Props {
    articles: ReceivedArticle[];
    tags: string;
}

function Tags_Component(props: Props) {
    const page_title = `${props.tags}`;
    const tags_slug = String(props.tags ?? "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const meta_url = `https://stuyspec.com/tags/${tags_slug}`;
    const meta_description = `${props.tags}`;
    return (
        <>
            <Head>
                {generateMetaTags(page_title, meta_description, meta_url)}
            </Head>

            <main id={styles.main}>
                <div id={styles.title_bar}>
                    <h1>
                        {props.tags}
                    </h1>
                </div>
                <MixedArticleDisplay
                    articles={props.articles}
                    display_department
                />
            </main>
        </>
    );
};
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export async function getServerSideProps(context: NextPageContext) {
    const tags = String(context.query.tags);
    console.log(context.query);
    let articles = await get_articles_by_query({ tags: { $regex: `^${escapeRegex(tags)}$`, $options: "i" } }, 75);
    articles = JSON.parse(JSON.stringify(articles));
    console.log(articles.length);
    if (articles.length > 0) {
        return {
            props: {
                articles,
                tags,
            },
        };
    } else {
        return {
            notFound: true,
            tags: articles[0].tags,
        };
    }
}

export default Tags_Component;