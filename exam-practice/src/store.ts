/** 記録の置き場所。この端末のブラウザにだけ残す（外へは送らない） */
import { disk } from "../../shared/save.ts";
/** 記録の名前のはじまり。セーブファイルに入れるものを見分ける */
export const PRE = "exam-practice-";
export const read = disk.read, write = disk.write;
