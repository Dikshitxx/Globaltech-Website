"use client";

import Image from "next/image";
import { getTeamMemberInitials, hasTeamMemberPhoto } from "@/lib/team-member-presentation";
import styles from "./team-orbit.module.css";

type TeamMember = {
  id: number;
  name: string;
  image: string | null;
};

type TeamOrbitProps = {
  members: readonly TeamMember[];
  moreCount: number;
};

export default function TeamOrbit({ members, moreCount }: TeamOrbitProps) {
  const orbitItems = [
    ...members.map((member) => ({ kind: "member" as const, member })),
    ...(moreCount > 0 ? [{ kind: "more" as const }] : []),
  ];

  return (
    <div
      aria-label={members.length ? `GlobalTech published team profiles for ${members.map((member) => member.name).join(", ")}${moreCount ? ` and ${moreCount} more team members` : ""}` : "No team profiles have been published yet"}
      className={styles.orbit}
      role="img"
    >
      <div className={styles.track}>
        <svg aria-hidden="true" className={styles.path} viewBox="0 0 260 260">
          <circle
            cx="130"
            cy="130"
            r="108"
            fill="none"
            stroke="currentColor"
            strokeDasharray="4 7"
            strokeOpacity="0.4"
            strokeWidth="1.25"
          />
        </svg>

        {orbitItems.map((item, index) => {
          const angle = ((index * (360 / orbitItems.length) - 90) * Math.PI) / 180;
          const hasPhoto = item.kind === "member" && hasTeamMemberPhoto(item.member.image);
          const position = {
            left: `${50 + Math.cos(angle) * 39}%`,
            top: `${50 + Math.sin(angle) * 39}%`,
          };

          return (
            <span className={styles.node} key={item.kind === "member" ? item.member.id : "more"} style={position}>
              <span className={styles.counterRotation}>
                {item.kind === "member" ? (
                  <span
                    aria-label={`${item.member.name}, ${hasPhoto ? "profile portrait" : "profile image unavailable"}`}
                    className={styles.avatarTrigger}
                    role="img"
                    tabIndex={0}
                  >
                    {hasPhoto ? (
                      <Image
                        alt=""
                        className={styles.avatarImage}
                        fill
                        sizes="(max-width: 767px) 40px, 48px"
                        src={item.member.image!}
                      />
                    ) : (
                      <span aria-hidden="true" className={`${styles.avatarImage} grid place-items-center bg-white text-sm font-semibold text-[#087BEE]`}>
                        {getTeamMemberInitials(item.member.name)}
                      </span>
                    )}
                    <span aria-hidden="true" className={styles.tooltip}>
                      {item.member.name}
                    </span>
                  </span>
                ) : (
                  <span aria-label={`${moreCount} more team members`} className={styles.moreBubble}>
                    +{moreCount}
                  </span>
                )}
              </span>
            </span>
          );
        })}
      </div>
      <span aria-hidden="true" className={styles.center}>
        Our
        <br />
        team
      </span>
    </div>
  );
}
