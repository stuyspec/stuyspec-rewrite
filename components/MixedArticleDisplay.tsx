import {
	DepartmentsArray,
	DepartmentsArrayDisplay,
	ReceivedArticle,
} from "../ts_types/db_types";
import Link from "next/link";
import Image from "next/image";
import styles from "../styles/MixedArticleDisplay.module.css";
import groupByImageExists from "../utils/groupArticles";
import generate_contributors_jsx from "./GenerateContributorsJSX";
import { useCallback, useEffect, useState, Fragment } from "react";
import MixedAdvertisement from "../advertisements/MixedAdvertisement";


//MAKES AN ARTICLE COMPONENT ON THE MAIN PAGE
//DESPITE WHAT THE NAME SUGGESTS
function CenterArticle(props: {
	article: ReceivedArticle;
	display_image?: boolean;
	display_department?: boolean;
}) {
	const article = props.article;
	const tags_slug = String(article.tags).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); // make slug clean
	return (
		<div className={styles.article} key={String(article._id)}>
			{props.display_image && article.cover_image ? (
				<Link passHref href={"/article/" + article.slug}>
					<div className={styles.centerImageContainer}>
						<Image
							alt="big image"
							className={styles.centerImage}
							src={article.cover_image}
							sizes="800px"
							quality={90}
							fill
						/>
					</div>
				</Link>
			) : (
				<></>
			)}
			{props.display_department ? (
				<Link
					href={`/department/${DepartmentsArray[article.section_id]}`}
					passHref
				>
					<p
						id={styles.articleInfo}
						className={styles.department + " discrete-link"}
						style={{
							fontFamily: "var(--secondary-font)",
						}}
					>
						{DepartmentsArrayDisplay[article.section_id]}
					</p>
				</Link>
			) : (
				<></>
			)}
			<Link passHref href={"/article/" + article.slug}>
				<h2 id={styles.title} className="discrete-link" dangerouslySetInnerHTML={{ __html: article.title }}>
				</h2>
			</Link>
			<p
				className={styles.authors}
				style={{
					fontFamily: "var(--secondary-font)",
				}}
			>
				By&nbsp;
				{generate_contributors_jsx(article.contributors)}
			</p>
			<Link passHref href={"/article/" + article.slug}>
				<p id={styles.summary}>
					{article.summary}
				</p>
			</Link>

			<p className={styles.article_volume_issue}>
				<Link href={`/volume/${article.volume}/issue/${article.issue}`} className="discrete-link">
					Issue {article.issue}, Volume {article.volume}
				</Link>
			</p>
			<span>{" || "}</span>
			{(() => {
  				const date = article.created_at ? new Date(article.created_at) : null;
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
  				) : <span id={styles.month_year}>{article.volume + 1909}{"-"}{article.volume + 1910}</span>; // if ISOdate does not exist
			})()}
			{article.tags != null && (<p id={styles.tags}><a href={`/tags/${tags_slug}`}>
          {article.tags}</a></p>)}
		</div>
	);
}

export default function MixedArticleDisplay(props: {
	articles: ReceivedArticle[];
	display_department?: boolean;
	additional_article_function?: any;
}) {
	const ad_spacing = 3;
	let adsShown: boolean = true;
	if(MixedAdvertisement({index: 0}) == -1) adsShown = false;

	const returnProcessedArticles = useCallback(
		(articles_input: ReceivedArticle[]) => {
			let image_articles; 
			if (!adsShown) { image_articles = Math.floor(articles_input.length / 3.5)-1; }
			else { image_articles = Math.floor(articles_input.length / 3.5); }
			//Make the grouping of articles with images and those without images
			const grouping = groupByImageExists(articles_input);

			//Sort the articles with the photos based on rank issue and volume
			const articlesWithPhotos = grouping["withPhotos"]
				.slice(0)
				.slice(0, image_articles)
				.sort((a, b) => (b.rank || 0) - (a.rank || 0))
				.sort((a, b) => b.issue - a.issue)
				.sort((a, b) => b.volume - a.volume);

			const articlesWithoutPhotos = grouping.withoutPhotos.concat(
				grouping.withPhotos.slice(0).slice(image_articles)
			);

			let process_sorted_articles = articles_input
				.slice(0)
				.sort((a, b) => b.volume - a.volume)
				.sort((a, b) => b.issue - a.issue);

			process_sorted_articles.splice(
				process_sorted_articles.findIndex(
					(v) => v._id == grouping["withPhotos"][0]._id
				),
				1
			);

			process_sorted_articles = [
				grouping["withPhotos"][0],
				...process_sorted_articles,
			];

			return {
				articlesWithPhotos,
				articlesWithoutPhotos,
				sortedArticles: process_sorted_articles,
			};
		},
		[]
	);

	const [articlesProcessed, setArticlesProcessed] = useState(
		returnProcessedArticles(props.articles)
	);

	useEffect(() => {
		setArticlesProcessed(returnProcessedArticles(props.articles));
	}, [props.articles, returnProcessedArticles]);

	let num_articles_each_side;
	if (!adsShown) { num_articles_each_side = Math.floor(articlesProcessed.articlesWithoutPhotos.length / 2); }
	else { num_articles_each_side = Math.floor(articlesProcessed.articlesWithoutPhotos.length / 3); }

	const handle_load_more = async () => {
		if (props.additional_article_function) {
			const articles = (await props.additional_article_function(
				articlesProcessed.sortedArticles.length,
				articlesProcessed.sortedArticles.length
			)) as ReceivedArticle[];

			const sorted_articles = articlesProcessed.sortedArticles.concat(
				articles
					.sort((a, b) => b.volume - a.volume)
					.sort((a, b) => b.issue - a.issue)
			);
			const image_articles = Math.floor(articles.length / 3.5);
			const grouping = groupByImageExists(articles);
			const articles_with_photos =
				articlesProcessed.articlesWithPhotos.concat(
					grouping.withPhotos.slice(0).slice(0, image_articles)
				);

			const articles_without_photos =
				articlesProcessed.articlesWithoutPhotos.concat(
					grouping.withoutPhotos.concat(
						grouping.withPhotos.slice(0).slice(image_articles)
					)
				);

			setArticlesProcessed({
				articlesWithPhotos: articles_with_photos,
				articlesWithoutPhotos: articles_without_photos,
				sortedArticles: sorted_articles,
			});
		}
	};

	return (
		<div id={styles.mixed_article_view_container}>
			<div id={styles.mixed_article_view}>
				{/*FOR DISPLAYING ON THE COMPOUTER. LEFT CENTER_DESKTOP AND RIGHT */}
				<section id={styles.left}>
					{articlesProcessed.articlesWithoutPhotos
						.slice(0)
						.slice(0, num_articles_each_side + 1)
						.map((article, index) => (
							<Fragment key={index}>
								<CenterArticle
									article={article}
									display_department={
										props.display_department
									}
								/>
								{index % ad_spacing == 0 && adsShown? (
									<div className={styles.ad_parent }>
										<MixedAdvertisement
											index={index / ad_spacing}
										/>
									</div>
								) : (
									<></>
								)}
							</Fragment>
						))}
				</section>
				<section id={styles.center_desktop}>
					<div className={styles.top}>
						{articlesProcessed.articlesWithPhotos
							.slice(0)
							.slice(0, 1)
							.map((article_iterator, index) => (
								<CenterArticle
									key={index}
									article={article_iterator}
									display_image
									display_department={
										props.display_department
									}
								/>
							))}
					</div>
					<div className={styles.bottom}>
						{articlesProcessed.articlesWithPhotos
							.slice(0)
							.slice(1)
							.map((article_iterator, index) => (
								<CenterArticle
									key={index}
									article={article_iterator}
									display_image
									display_department={
										props.display_department
									}
								/>
							))}
					</div>
				</section>
				<section id={styles.right}>
					{articlesProcessed.articlesWithoutPhotos
						.slice(0)
						.slice(num_articles_each_side, num_articles_each_side * 2 + 1)
						.map((article, index) => (
							<Fragment key={index}>
								<CenterArticle
									article={article}
									display_department={
										props.display_department
									}
								/>
								{index % ad_spacing == 1 && adsShown ? (
									<div className={styles.ad_parent}>
										<MixedAdvertisement
											index={Math.floor(index / ad_spacing)}
										/>
									</div>
								) : (
									<></>
								)}
							</Fragment>
						))}
				</section>

				{/*FOR MOBILE VIEWING. MOBILE VIEWING DOES NOT HAVE
				3X3 LAYOUT AND DOES NOT NEED ANYTHING FANCY */}
				<section id={styles.top_mobile}>
					{articlesProcessed.sortedArticles
						.slice(0)
						.map((article, index) => (
							<Fragment key={index}>
								<CenterArticle
									article={article}
									display_image
									display_department={
										props.display_department
									}
								/>
								{index % ad_spacing == 1 && index != 0 && adsShown ? (
									<div className={styles.ad_parent}>
										<MixedAdvertisement
											index={Math.floor(
												index / ad_spacing
											)}
										/>
									</div>
								) : (
									<></>
								)}
							</Fragment>
						))}
				</section>
			</div>
			{props.additional_article_function ? (
				<>
					<button
						onClick={handle_load_more}
						id={styles.load_more_button}
					>
						Load more
					</button>
				</>
			) : (
				<></>
			)}
		</div>
	);
}
