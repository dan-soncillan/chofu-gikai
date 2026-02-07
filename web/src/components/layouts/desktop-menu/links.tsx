import Link from "next/link";
import { EXTERNAL_LINKS } from "@/config/external-links";

type FooterLinkItem = {
  label: string;
  href: string;
  external?: boolean;
};

const links: FooterLinkItem[] = [
  {
    label: "調布市議会 公式サイト",
    href: EXTERNAL_LINKS.CHOFU_GIKAI,
    external: true,
  },
  {
    label: "利用規約",
    href: "/terms",
    external: false,
  },
  {
    label: "プライバシーポリシー",
    href: "/privacy",
    external: false,
  },
];

/**
 * デスクトップメニュー: フッターリンク（サイドバー内）
 */
export function DesktopMenuLinks() {
  return (
    <div className="flex flex-col gap-1.5">
      {links.map((link) => (
        <Link
          key={link.label}
          href={link.href}
          target={link.external ? "_blank" : undefined}
          rel={link.external ? "noreferrer" : undefined}
          className="font-medium text-xs transition-opacity hover:opacity-70"
          style={{
            lineHeight: "1.48em",
          }}
        >
          {link.label}
        </Link>
      ))}
      <p
        className="font-medium text-xs"
        style={{
          lineHeight: "1.48em",
        }}
      >
        調布市議会ウォッチ
      </p>
    </div>
  );
}
