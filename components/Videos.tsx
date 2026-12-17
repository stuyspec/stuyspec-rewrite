import { ReceivedArticle, ReceivedStaff } from "../ts_types/db_types";
import { NextPageContext } from "next";
import styles from "../styles/SearchRoute.module.css";
import VideoDisplay from "../components/VideoDisplay";

import { useState, useEffect } from "react";

interface Props {
  articles: ReceivedArticle[];
}

enum sortingOptions {
  Newest = "newest",
  Relevance = "relevance",
  Oldest = "oldest",
}

function SearchRoute(props: Props) {
  const [sortingOption, setSortingOption] = useState<sortingOptions>(sortingOptions.Newest);
  const [sortedArticles, setSortedArticles] = useState<ReceivedArticle[]>(props.articles);

  useEffect(() => {
    sortArticles();
  }, [sortingOption]);

  const handleSortChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSortingOption(event.target.value as sortingOptions);
  };

  const sortArticles = () => {
    const articlesCopy = [...props.articles];

    if (sortingOption === sortingOptions.Newest) {
      articlesCopy.sort((a, b) => {
        if (a.volume === b.volume) {
          return b.issue - a.issue;
        }
        return b.volume - a.volume;
      });
    } else if (sortingOption === sortingOptions.Oldest) {
      articlesCopy.sort((a, b) => {
        if (a.volume === b.volume) {
          return a.issue - b.issue;
        }
        return a.volume - b.volume;
      });
    }

    setSortedArticles(articlesCopy);
  };

  return (
    <div>
      <main id={styles.main}>
        <VideoDisplay articles={sortedArticles} />
      </main>
    </div>
  );
};

export default SearchRoute;
