import { SAPSCategory } from "entities/enums";

/**
 * Sizing report data.
 */
export type SizingReport = {
    /**
     * ID of the saved report file.
     */
    reportId?: string;
    /**
     * Unique identifier within the SAP landscape.
     */
    sid?: string;
    label?: string;
    /**
     * Memory requirement in GB
     */
    memoryRequirement?: number;
    tierId:number;
    /**
     * 
     * Memory requirement after optimization in GB
     */
    memoryRequirementAfterOptimization?: number;
    /**
     * For an upgrade shadow instance
     */
    memoryRequirementForShadowInstance?: number;
    /**
     * SAPS category
     */
    sapsCategory: SAPSCategory;
    /**
     * Sizing report file name/identifier.
     * Undefined for manually entered reports.
     */
    sizingReportFile?: string;
    /**
     * Original unparsed sizing report file lines.
     * Undefined for manually entered reports.
     */
    sizingReportLines?: string[];
    /**
     * Timestamp when the report was uploaded or input.
     */
    createdAt: Date | string;
}