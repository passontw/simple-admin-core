// Atlas 設定：以 Ent schema 為單一事實來源，產生並套用 versioned migration。
// ATLAS_DEV_URL 指向用來計算 diff 的暫存資料庫（scratch），不可指向有資料的資料庫。
env "local" {
  src = "ent://rpc/ent/schema"
  dev = getenv("ATLAS_DEV_URL")
  migration {
    dir = "file://migrations"
  }
  // casbin_rules 由 Casbin ent adapter 定義，不在 Ent schema 內；diff 時不產生 DROP TABLE，避免誤刪。
  diff {
    skip {
      drop_table = true
    }
  }
  format {
    migrate {
      diff = format("{{ sql . \"  \" }}")
    }
  }
}
