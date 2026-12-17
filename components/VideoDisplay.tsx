import {
  ReceivedArticle,
  DepartmentsArray,
  DepartmentsArrayDisplay,
} from "../ts_types/db_types";
import Link from "next/link";
import Image from "next/image";
import styles from "../styles/VideoDisplay.module.css";
import generate_contributors_jsx from "./GenerateContributorsJSX";

function getVideoImage(link: string) {
  // EX: https://www.youtube.com/watch?v=dQw4w9WgXcQ
  let id = link.replace(/^https:\/\/www\.youtube\.com\/watch\?v=/, "");
  let newLink = `https://img.youtube.com/vi/${id}/0.jpg`;
  console.log(newLink);
  return newLink;
}

export default function VideoDisplay(props: { articles: ReceivedArticle[] }) {
  return (
    <section id={styles.list_view}>
      {props.articles.map((article) => (
        <div className={styles.item} key={article._id as any}>
          <div className={styles.inner_item}>
            {article.video_link ? (
              /*
							<iframe src={getVideoEmbed(article.video_link)}
  									allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
									style={{aspectRatio: "1.5/1", maxWidth: "250px", maxHeight: "200px"}}>
							</iframe>
							*/
              <a
                className={styles.video_wrapper}
                href={`/article/${article.slug}`}
              >
                <img
                  src={`${getVideoImage(article.video_link)}`}
                  className={styles.video_thumbnail}
                />
                <img
                  className={styles.play_button}
                  src="/svg/play-button.svg"
                ></img>
              </a>
            ) : (
              <></>
            )}

            <div className={styles.item_left}>
              <h2>
                <Link
                  href={`/article/${article.slug}`}
                  className="discrete-link"
                  dangerouslySetInnerHTML={{ __html: article.title }}
                ></Link>
              </h2>
              <div className={styles.authors}>
                {generate_contributors_jsx(article.contributors)}
              </div>
              <p className={styles.summary}>
                {article.summary.slice(0, 100).trim()}...
              </p>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <p id={styles.article_volume_issue} className="discrete-link">
                <Link href={`/volume/${article.volume}/issue/${article.issue}`}>
                  Issue {article.issue}, Volume {article.volume}
                </Link>
              </p>
              {(() => {
                const date = article.created_at
                  ? new Date(article.created_at)
                  : null;
                const isValidDate = date && !isNaN(date.getTime());

                return isValidDate ? (
                  <span id={styles.month_year}>
                    {" "}
                    {date.toLocaleDateString("en-US", {
                      month: "long",
                      year: "numeric",
                      timeZone: "UTC",
                    })}
                  </span>
                ) : (
                  <span id={styles.month_year}>
                    {article.volume + 1909}
                    {"-"}
                    {article.volume + 1910}
                  </span>
                ); // if ISOdate does not exist
              })()}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
