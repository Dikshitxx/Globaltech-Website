import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Briefcase,
  Building2,
  ClipboardList,
  FileText,
  Mail,
  Newspaper,
  Package,
  Plus,
} from "lucide-react";
import styles from "./DashboardOverview.module.css";

const icons = {
  products: Package,
  services: Briefcase,
  clients: Building2,
  drafts: ClipboardList,
  messages: Mail,
};

const dateTime = new Intl.DateTimeFormat("en-NP", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kathmandu",
});

const formatDate = (value) => dateTime.format(new Date(value));

function CardHeading({ id, icon: Icon, title, detail }) {
  return (
    <div className={styles.cardHeading}>
      <span className={styles.cardIcon}><Icon size={18} aria-hidden="true" /></span>
      <div>
        <h2 id={id}>{title}</h2>
        {detail && <p>{detail}</p>}
      </div>
    </div>
  );
}

export default function DashboardOverview({
  user,
  metrics,
  updatedContent,
  drafts,
  activity,
  unreadEnquiryCount,
  unreadEnquiries,
  canCreateBlog,
  canCreateProduct,
}) {
  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Overview</p>
          <h1>Dashboard</h1>
          <p className={styles.welcome}>Welcome back, {user.firstName}.</p>
        </div>
        <div className={styles.actions}>
          {canCreateBlog && (
            <Link className="ops-btn" href="/admin/blog/new">
              <Plus size={15} aria-hidden="true" /> New blog
            </Link>
          )}
          {canCreateProduct && (
            <Link className="ops-btn ops-primary" href="/admin/products/new">
              <Plus size={15} aria-hidden="true" /> Add product
            </Link>
          )}
        </div>
      </header>

      {metrics.length > 0 && (
        <section aria-label="Content totals" className={styles.metrics}>
          {metrics.map((metric) => {
            const Icon = icons[metric.icon];
            const contents = (
              <>
                <span className={styles.metricIcon}><Icon size={23} aria-hidden="true" /></span>
                <span className={styles.metricCopy}>
                  <span className={styles.metricLabel}>{metric.label}</span>
                  <strong>{new Intl.NumberFormat("en-NP").format(metric.value)}</strong>
                </span>
                {metric.href && <ArrowUpRight className={styles.metricArrow} size={16} aria-hidden="true" />}
              </>
            );
            return metric.href ? (
              <Link className={styles.metric} href={metric.href} key={metric.label}>{contents}</Link>
            ) : (
              <div className={styles.metricStatic} key={metric.label}>{contents}</div>
            );
          })}
        </section>
      )}

      <div className={styles.columns}>
        <section aria-labelledby="dashboard-activity" className={`ops-card ${styles.card}`}>
          <CardHeading id="dashboard-activity" icon={Activity} title="Recent activity" detail="Latest CMS changes" />
          {activity.length ? (
            <ul className={styles.activityList}>
              {activity.map((item) => (
                <li key={item.id}>
                  <span className={styles.activityMark} aria-hidden="true" />
                  <div className={styles.activityBody}>
                    <span className={styles.activityText}>{item.summary}</span>
                    <span className={styles.activityActor}>By {item.actorName}</span>
                    {item.entries.length > 1 && (
                      <details className={styles.activityDetails}>
                        <summary>Show {item.entries.length} recorded changes</summary>
                        <ul>
                          {item.entries.map((entry) => (
                            <li key={entry.id}>
                              <span>{entry.summary}</span>
                              <time dateTime={entry.createdAt.toISOString()}>{formatDate(entry.createdAt)}</time>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </div>
                  <time dateTime={item.createdAt.toISOString()}>{formatDate(item.createdAt)}</time>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>No recent CMS activity is available.</p>
          )}
        </section>

        {(unreadEnquiryCount !== null || drafts.length > 0) && (
          <div className={styles.sideColumn}>
            {unreadEnquiryCount !== null && (
              <section aria-labelledby="dashboard-enquiries" className={`ops-card ${styles.card}`}>
                <CardHeading
                  id="dashboard-enquiries"
                  icon={Mail}
                  title="Unread enquiries"
                  detail={unreadEnquiryCount ? `${unreadEnquiryCount} waiting for review` : "Inbox is clear"}
                />
                {unreadEnquiries.length ? (
                  <ul className={styles.enquiryList}>
                    {unreadEnquiries.map((enquiry) => (
                      <li key={enquiry.id}>
                        <Link href={`/admin/messages/${enquiry.id}`}>
                          <span className={styles.enquiryCopy}>
                            <strong>{enquiry.name}</strong>
                            <span>{enquiry.subject}</span>
                          </span>
                          <time dateTime={enquiry.createdAt.toISOString()}>{formatDate(enquiry.createdAt)}</time>
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={styles.emptyCompact}>
                    No unread messages. <Link href="/admin/messages">View inbox</Link>
                  </p>
                )}
              </section>
            )}

            {drafts.length > 0 && (
              <section aria-labelledby="dashboard-drafts" className={`ops-card ${styles.card}`}>
                <CardHeading id="dashboard-drafts" icon={FileText} title="Drafts waiting to publish" detail="Products, services and testimonials" />
                <ul className={styles.draftList}>
                  {drafts.map((draft) => (
                    <li key={`${draft.type}-${draft.id}`}>
                      <Link href={draft.href}>
                        <span className={styles.recordName}>{draft.name}</span>
                        <span className={styles.recordType}>{draft.type}</span>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </Link>
                      <time dateTime={draft.updatedAt.toISOString()}>{formatDate(draft.updatedAt)}</time>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>

      <section aria-labelledby="dashboard-updated" className={`ops-card ${styles.card}`}>
        <div className={styles.sectionHeading}>
          <CardHeading id="dashboard-updated" icon={Newspaper} title="Recently updated content" detail="Latest records across the modules you can access" />
        </div>
        {updatedContent.length ? (
          <div className={styles.tableWrap}>
            <table className={styles.table} aria-label="Recently updated content">
              <thead>
                <tr><th scope="col">Title</th><th scope="col">Type</th><th scope="col">Last updated</th><th scope="col">Status</th></tr>
              </thead>
              <tbody>
                {updatedContent.map((item) => (
                  <tr key={`${item.type}-${item.id}`}>
                    <td data-label="Title"><Link href={item.href}>{item.name}</Link></td>
                    <td data-label="Type">{item.type}</td>
                    <td data-label="Last updated"><time dateTime={item.updatedAt.toISOString()}>{formatDate(item.updatedAt)}</time></td>
                    <td data-label="Status"><span className={`${styles.status} ${item.status === "Published" || item.status === "Active" ? styles.statusLive : styles.statusDraft}`}>{item.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className={styles.empty}>No content records are available yet.</p>
        )}
      </section>
    </div>
  );
}
