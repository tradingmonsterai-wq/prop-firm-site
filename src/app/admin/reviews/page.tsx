import { setReviewHidden } from "@/app/actions";
import { DeleteButton } from "@/components/client";
import { Empty, Stars } from "@/components/ui";
import { allReviews } from "@/lib/data";
import { day } from "@/lib/format";
import { isAdmin } from "@/lib/guard";

export default async function AdminReviews() {
  if (!(await isAdmin())) return null;
  const reviews = await allReviews();
  return (
    <>
      <div className="admin-head"><h1>Reviews</h1></div>
      {reviews.length === 0 ? <Empty title="No reviews yet"><p>Reviews appear here as soon as traders post them.</p></Empty> : (
        <ul className="admin-reviews">
          {reviews.map((review) => (
            <li key={review.id}>
              <p className="review-meta">
                <Stars rating={review.rating} /><strong>{review.firm_name}</strong>
                <span>{review.user_name}</span><span className="muted">{day(review.created_on)}</span>
                {review.hidden && <span className="muted">Hidden</span>}
              </p>
              <p className="review-body">{review.body}</p>
              <div className="row-actions">
                <form action={setReviewHidden}>
                  <input type="hidden" name="id" value={review.id} />
                  <input type="hidden" name="hidden" value={review.hidden ? "0" : "1"} />
                  <button className="link-button">{review.hidden ? "Show on site" : "Hide from site"}</button>
                </form>
                <DeleteButton kind="review" id={review.id} name={`review by ${review.user_name}`} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
