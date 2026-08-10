use prompt_maestro_domain::SyncMetadata;

pub trait SyncProvider {
    fn provider_name(&self) -> &'static str;
    fn export_sync_package(&self) -> Result<String, String>;
    fn import_sync_package(&self, payload: &str) -> Result<SyncMetadata, String>;
}

pub struct LocalFileSyncProvider;

impl SyncProvider for LocalFileSyncProvider {
    fn provider_name(&self) -> &'static str {
        "Local File CSV Sync"
    }

    fn export_sync_package(&self) -> Result<String, String> {
        Ok("LOCAL_CSV_EXPORT".to_string())
    }

    fn import_sync_package(&self, _payload: &str) -> Result<SyncMetadata, String> {
        Ok(SyncMetadata {
            id: "sync-1".to_string(),
            device_id: "local-dev".to_string(),
            last_sync: Some(chrono::Utc::now().to_rfc3339()),
            last_export: Some(chrono::Utc::now().to_rfc3339()),
            last_import: Some(chrono::Utc::now().to_rfc3339()),
            version: "1.0.0".to_string(),
        })
    }
}

pub struct GoogleDriveSyncProvider;

impl SyncProvider for GoogleDriveSyncProvider {
    fn provider_name(&self) -> &'static str {
        "Google Drive CSV Sync (Optional)"
    }

    fn export_sync_package(&self) -> Result<String, String> {
        Ok("GDRIVE_EXPORT_PACKAGE".to_string())
    }

    fn import_sync_package(&self, _payload: &str) -> Result<SyncMetadata, String> {
        Ok(SyncMetadata {
            id: "gdrive-1".to_string(),
            device_id: "gdrive-remote".to_string(),
            last_sync: Some(chrono::Utc::now().to_rfc3339()),
            last_export: Some(chrono::Utc::now().to_rfc3339()),
            last_import: Some(chrono::Utc::now().to_rfc3339()),
            version: "1.0.0".to_string(),
        })
    }
}
