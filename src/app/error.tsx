"use client";

export default function ErrorPage() {
  return (
    <div className="page narrow">
      <h1>This page did not open.</h1>
      <p>Reload it. What you already saved is still kept.</p>
      <p>
        <a className="button" href="/">
          Back to Tend
        </a>
      </p>
    </div>
  );
}
