use prompt_maestro_domain::{Category, DomainError, Product};
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct ImportReport {
    pub total_processed: usize,
    pub new_records: usize,
    pub updated_records: usize,
    pub duplicates: usize,
    pub errors_count: usize,
    pub error_logs: Vec<String>,
}

pub struct CsvEngine;

impl CsvEngine {
    pub fn new_report() -> ImportReport {
        ImportReport {
            total_processed: 0,
            new_records: 0,
            updated_records: 0,
            duplicates: 0,
            errors_count: 0,
            error_logs: Vec::new(),
        }
    }
}
