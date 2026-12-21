/**
 * failOnError — ビルド中にエラーが出たらプロセスを exit code 1 で終わらせる
 *
 * Lume はプラグインが log.error で出したエラー (lightningcss の構文エラーなど) や
 * ビルド中の例外をログに出すだけで、`lume build` 自体は exit code 0 で終わる。
 * これだと CI がビルドの失敗を検知できないため、afterBuild の時点でエラーログが
 * なければ成功とみなし、それ以外 (エラーログあり / 例外で afterBuild まで到達せず)
 * はプロセス終了時に exit code を 1 にする。
 *
 * 警告 (WARN) では失敗させない。
 *
 * Ordering: 任意 (dev サーバーでは登録しない)
 * Register: site.use(failOnError());
 * Remove:   このファイルと _config.ts の import + 登録行を削除
 */

import { log } from "@lumeland/core/utils/log.ts";
import type Site from "@lumeland/core/site.ts";

export default function failOnError() {
  return (site: Site) => {
    let started = false;
    let succeeded = false;

    site.addEventListener("beforeBuild", () => {
      started = true;
    });
    // log.output() がログを消すので、その前の afterBuild で判定する
    site.addEventListener("afterBuild", () => {
      succeeded = !log.hasErrors;
    });

    // `lume run` などビルドしないコマンドでは失敗扱いにしない
    process.once("exit", () => {
      if (started && !succeeded) process.exitCode = 1;
    });
  };
}
