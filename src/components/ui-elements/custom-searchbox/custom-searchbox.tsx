import React, { ChangeEvent } from 'react';
import { Form, FormControl, InputGroup } from 'react-bootstrap';

interface CustomSearchboxProps {
    value: string;
    onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

const CustomSearchbox: React.FC<CustomSearchboxProps> = ({ value, onChange }) => {
    return (
       <Form className="search-form">
            <InputGroup>
                <FormControl
                    type="text"
                    placeholder="Search"
                    aria-label="Search"
                    className="search-input"
                    value={value}
                    onChange={onChange}
                />
            </InputGroup>
        </Form>
    );
};

export default CustomSearchbox;
