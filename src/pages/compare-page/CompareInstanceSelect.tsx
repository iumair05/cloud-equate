import { faChevronDown, faInfoCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { CloudVendor, UsageType } from "entities/enums";
import { InstanceModel } from "entities/models";
import { Region } from "entities/models/report";
import { useState, useEffect } from "react";
import { OverlayTrigger, Popover, Tooltip } from "react-bootstrap";
import { Typeahead } from "react-bootstrap-typeahead";
import Form from "react-bootstrap/Form";
import { useTranslation } from "react-i18next";
import { Dropdown, DropdownButton, Button } from "react-bootstrap";
import NoSSR from "react-no-ssr";
import { convertFileSize } from "utils";
import { useTranslate } from "hooks";

type PropTypes = {
  id: string;
  placeholder?: string;
  vendor?: CloudVendor | null;
  region?: Region | null;
  usage: UsageType;
  disabled?: boolean;
  isInvalid?: boolean;
  value?: InstanceModel | null;
  onChange?: (value?: InstanceModel | null) => void;
  options?: any;
  label?: string | null;
  toolTipText?: string;
  isloading?:boolean;
  showsort?: boolean;
  context: "dbInstance" | "cpu" | "ram"; // New prop for context
  instanceLoading?: any,
  primaryRegion?:any,
  noOverlay?:any,
};

const CompareInstanceSelect = ({
  id,
  usage,
  placeholder,
  vendor,
  region,
  disabled,
  isInvalid,
  value,
  onChange,
  options,
  isloading,
  label,
  toolTipText,
  showsort,
  primaryRegion,
  instanceLoading,
  noOverlay,
  context, // Include context in the destructuring
}: PropTypes) => {
  const { t } = useTranslation();
 
  const [sortingOption, setSortingOption] = useState<string | null>("Name");
  const [sortingOrder, setSortingOrder] = useState("asc");
  const [searchQuery, setSearchQuery] = useState(''); // State for search query
  const [displayOptions, setDisplayOptions] = useState([]);

  const handleChange = (selected: InstanceModel[] | null) => {
    onChange && onChange((selected && selected[0]) || null);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const getFilteredData = () => {
    // Context-based filtering logic
    switch (context) {
      case "cpu":
        // Filter for CPU related instances
        return options?.instances.filter((d: InstanceModel) => {
          // Log the vcpu value
          return d.vcpu; // Your CPU filtering logic here
        });
      case "ram":
        // Filter for RAM related instances
        return options?.instances.filter(
          (d: InstanceModel) => d.memory /* RAM filtering logic */
        );
      case "dbInstance":
      default:
        return options?.instances || [];
    }
  };

  
  // const getSortedOptions = () => {
  //   // ... existing sorting logic
  //   return filteredData.sort(/* sorting logic */);
  // };
  const getSortedOptions = () => {
    return (options?.instances || [])
      .filter((d: { isCertified: boolean }) =>
        usage === UsageType.HANA_INSTANCE ? d.isCertified === true : true
      )
      .sort(
        (
          a: {
            code: string;
            isCertified: boolean;
            memory: number;
            vcpu: number;
          },
          b: {
            code: string;
            isCertified: boolean;
            memory: number;
            vcpu: number;
          }
        ) => {
          const sortOrderFactor = sortingOrder === "asc" ? 1 : -1;

          if (sortingOption === "Name") {
            // Extract letters and numbers separately
            const [, prefixA, numberA] =
              a.code.match(/(.{2})(?:.*-([0-9]+))?/) || [];
            const [, prefixB, numberB] =
              b.code.match(/(.{2})(?:.*-([0-9]+))?/) || [];

            // Compare first two characters
            const letterComparison = prefixA.localeCompare(prefixB);
            if (letterComparison !== 0) {
              return sortOrderFactor * letterComparison;
            }

            // If first two characters are the same, compare their numeric values
            const numA = numberA ? parseInt(numberA, 10) : 0;
            const numB = numberB ? parseInt(numberB, 10) : 0;

            return sortOrderFactor * (numA - numB);
          }
          // if (sortingOption === 'Name') {
          //   return sortOrderFactor * a.code.localeCompare(b.code);
          // }
          else if (sortingOption === "Memory") {
            return sortOrderFactor * (a.memory - b.memory);
          } else if (sortingOption === "CPU") {
            return sortOrderFactor * (a.vcpu - b.vcpu);
          }
        }
      );
  };

  // const sortedOptions = getSortedOptions();

  const renderTypeaheadLabel = () => {
    // Context-based label rendering
    switch (context) {
      case "cpu":
        return "CPU Instance";
      case "ram":
        return "RAM Instance";
      case "dbInstance":
      default:
        return label || "Instance";
    }
  };
  const getLabelKeyForContext = () => {
    switch (context) {
      case "cpu":
        return "vcpu"; // Assuming 'vcpu' is the property for CPU
      case "ram":
        return "memory"; // Assuming 'memory' is the property for RAM
      case "dbInstance":
        return "code"; // Assuming 'code' is a property for dbInstance
      default:
        return "code"; // Fallback property
    }
  };
  const preprocessOptions = (options: any) => {
    return options.map((option: any) => ({
      ...option,
      vcpu: option.vcpu ? option.vcpu.toString() : "N/A",
      memory: option.memory ? option.memory.toString() : "N/A",
      code: option.code ? option.code.toString() : "N/A",
      // Add other properties as needed
    }));
  };
  
 

  useEffect(() => {
    // Update sortedOptions and displayOptions when options or other dependencies change
    const sortedOptions = preprocessOptions(getSortedOptions());
    if (searchQuery) {
      const filteredOptions = options?.instances?.filter((option: any) =>
        option.code.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setDisplayOptions(preprocessOptions(filteredOptions));
    } else {
      setDisplayOptions(sortedOptions);
    }
  }, [searchQuery, options?.instances, sortingOption, sortingOrder]);
 

  const typeahead = (
    <>
      <div className="options-container-compare">
      <NoSSR>
        <div className="compare-select-container">
          <Typeahead
            className="w-100 compare-typeahead compare-region"
            id={id}  
            selected={value ? [value] : []}
            onChange={handleChange as any}
            disabled={disabled}
            labelKey={getLabelKeyForContext()}
            placeholder={placeholder}
            isInvalid={isInvalid}
            isLoading={isloading}
            options={displayOptions}
            onInputChange={handleSearch}
            // maxHeight={`${500}px`} 
            renderMenuItemChildren={(optionItems: any) => {
              if (context === "dbInstance") {
                return (
                  <div>
                    <div className="server-container">
                      <div className="server-options">
                        <div>{optionItems?.code}&nbsp;|</div>
                        <div className="text-muted">
                          {t("compareInstance.CPU")}
                          <strong>{optionItems?.vcpu}&nbsp;|</strong>
                        </div>
                        <div>
                          {t("compareInstance.RAM")}
                          <strong>{optionItems?.memory}</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div className="server-container">
                  <div className="server-options">
                    {context === "cpu" ? (
                      <div className="text-muted">
                        {t("compareInstance.CPU")}:
                        <strong>{optionItems?.vcpu}</strong>
                      </div>
                    ) : (
                      <div className="text-muted">
                        {t("compareInstance.RAM")}:
                        <strong>{optionItems?.memory}</strong>
                      </div>
                    )}
                    <div>|&nbsp;{optionItems?.code}</div>
                  </div>
                </div>
              );
            }}
          />
          <FontAwesomeIcon icon={faChevronDown} className="typeahead-dropdown-icon" size="sm" />
        </div>
      </NoSSR>
      
      </div>
    </>
  );
  return !primaryRegion && !noOverlay === true ? (
    <OverlayTrigger
      placement="bottom"
      overlay={
        <Tooltip id="tooltip-disabled" className="custom-tooltip-rigion">
          {/* {t("compareInstance.select-region")} */}
        </Tooltip>
      }
    >
      <span>{typeahead}</span>
    </OverlayTrigger>
  ) : instanceLoading && !noOverlay === true ? (
    <OverlayTrigger
      placement="bottom"
      overlay={
        <Tooltip id="tooltip-disabled">
          {" "}
          {t("compareInstance.please-wait")}
        </Tooltip>
      }
    >
      <span>{typeahead}</span>
    </OverlayTrigger>
  ) : (
    typeahead
  );
};

export default CompareInstanceSelect;
