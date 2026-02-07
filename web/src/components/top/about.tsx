import Image from "next/image";
import { EXTERNAL_LINKS } from "@/config/external-links";
import { LinkButton } from "./link-button";

export function About() {
  return (
    <div className="py-8">
      <div className="flex flex-col gap-4">
        {/* ヘッダー */}
        <div className="flex flex-col gap-4">
          <h2>
            <Image
              src="/icons/about-typography.svg"
              alt="About"
              width={143}
              height={36}
              priority
            />
          </h2>
          <p className="text-sm font-bold text-primary-accent">
            調布市議会ウォッチとは
          </p>
        </div>

        {/* コンテンツ */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h3 className="text-2xl font-bold leading-[43.2px]">
              調布市議会での議論を
              <br />
              できる限りわかりやすく
            </h3>
            <p className="text-[15px] leading-[28px] text-black">
              調布市議会ウォッチは、調布市議会で今どんな議案が審議されているか、わかりやすく伝えるプラットフォームです。市民の声を市政に届けることを目指して、継続的にアップデートしていきます。
            </p>
          </div>

          {/* 調布市議会リンク */}
          <LinkButton
            href={EXTERNAL_LINKS.CHOFU_GIKAI}
            icon={{
              src: "/icons/info-icon.svg",
              alt: "",
              width: 23,
              height: 22,
            }}
          >
            調布市議会 公式サイト
          </LinkButton>
        </div>
      </div>
    </div>
  );
}
