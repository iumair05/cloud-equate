
import { faInfoCircle } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { CloudVendor, UsageType } from 'entities/enums';
import { InstanceModel } from 'entities/models';
import { Region } from 'entities/models/report';
import { useState } from 'react';
import { OverlayTrigger, Popover } from 'react-bootstrap';
import { Typeahead } from 'react-bootstrap-typeahead';
import Form from 'react-bootstrap/Form';
import { useTranslation } from 'react-i18next';
import { Dropdown, DropdownButton, Button } from 'react-bootstrap';
import NoSSR from 'react-no-ssr';
import { convertFileSize } from 'utils';


type PropTypes = {
  id: string;
  placeholder?: string;
  vendor?: CloudVendor | null;
  region?: Region | null;
  usage: UsageType;
  disabled?: boolean;
  isInvalid?: boolean;
  value?: InstanceModel | null;
  onChange?: (value?: InstanceModel | null) => void | null;
  options?: any;
  label?: string | null,
  toolTipText?: string,
  showsort?: boolean,
};

/**
 * Cloud region input component for a specific vendor.
 */
const StorageSelect = ({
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
  label,
  toolTipText,
  showsort,
}: PropTypes) => {
  const { t } = useTranslation();

  // State variables to track the selected sorting option and order
  const [sortingOption, setSortingOption] = useState<string | null>('Name');
  const [sortingOrder, setSortingOrder] = useState('asc');

  const handleChange = (selected: InstanceModel[] | null) => {
    onChange && onChange(selected && selected[0] || null);
  };

  const getSortedOptions = () => {
    return (options?.instances || []).filter(
      (d: { isCertified: boolean }) =>
        usage === UsageType.HANA_INSTANCE ? d.isCertified === true : true
    ).sort((a: { code: string; isCertified: boolean; memory: number; vcpu: number }, b: { code: string; isCertified: boolean; memory: number; vcpu: number }) => {
      const sortOrderFactor = sortingOrder === 'asc' ? 1 : -1;

      if (sortingOption === 'Name') {
        // Extract letters and numbers separately
        const [, prefixA, numberA] = a.code.match(/(.{2})(?:.*-([0-9]+))?/) || [];
        const [, prefixB, numberB] = b.code.match(/(.{2})(?:.*-([0-9]+))?/) || [];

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
      else if (sortingOption === 'Memory') {
        return sortOrderFactor * (a.memory - b.memory);
      } else if (sortingOption === 'CPU') {
        return sortOrderFactor * (a.vcpu - b.vcpu);
      }
    });
  };

  const toggleSortingOrder = () => {
    // Toggle between ascending and descending order
    setSortingOrder(sortingOrder === 'asc' ? 'desc' : 'asc');
  };

  const sortedOptions = getSortedOptions();

  const filteredData = (options?.instances || []).filter((d: { isCertified: boolean; }) => (usage === UsageType.HANA_INSTANCE ? d.isCertified === true : true))

  const typeahead = (

    <>
      <div className='options-container'>
        <Form.Label as="strong">{label as string}</Form.Label>
        <OverlayTrigger
          trigger={['hover', 'focus']}
          overlay={<Popover>
            <Popover.Header as='h3'></Popover.Header>
            <Popover.Body>
              {toolTipText}

            </Popover.Body>
          </Popover>}
        >
          <span>
          </span>
        </OverlayTrigger>
      </div>
      <NoSSR>
        <div className="d-flex  gap-1 ">
          <Typeahead
            className='w-100'
            id={id}
            selected={value ? [value] : []}
            onChange={handleChange as any}
            disabled={disabled}
            labelKey="code"
            placeholder={placeholder}
            isInvalid={isInvalid}
            options={sortedOptions} // Use sortedOptions instead of filteredData
            // renderMenuItemChildren={(optionItems: any) => (
            //   <div className="server-container">
            //     <div>{optionItems?.code}</div>
            //     <div className='server-options'>
            //       <div className="text-muted">
            //         {t('pages.reports.dbServerSelection.cpuCount')}&nbsp;
            //         <strong>
            //           {optionItems?.vcpu}&nbsp;
            //         </strong>
            //       </div>
            //       &
            //       <div>
            //         {t('pages.reports.dbServerSelection.memorySize')}&nbsp;
            //         <strong>
            //           {`${convertFileSize(optionItems?.memory)}`}
            //         </strong>
            //       </div>
            //     </div>
            //   </div>
            // )}
          />
          {/* <DropdownButton
            className=' dropdown-toggle-split'
            id="sorting-options-dropdown"
            title={sortingOption}
            variant="light"
            onSelect={(option) => setSortingOption(option)}
          >
            <Dropdown.Item eventKey="Name">Name</Dropdown.Item>
            <Dropdown.Item eventKey="isCertified">Certified</Dropdown.Item>
            <Dropdown.Item eventKey="Memory">Memory</Dropdown.Item>
            <Dropdown.Item eventKey="CPU">CPU</Dropdown.Item>
          </DropdownButton> */}
          {/* <Form.Control type="hidden" isInvalid={isInvalid}></Form.Control> */}
        </div>
      </NoSSR>
    </>
  );

  return !vendor || !region ? (
    <span>{typeahead}</span>
  ) : (
    typeahead
  );
};

export default StorageSelect;
