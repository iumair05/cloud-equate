import React, { useState, useEffect } from "react";
import {
  Container,
  Image,
  Nav,
  Navbar,
  NavDropdown,
  Col,
} from "react-bootstrap";
import { BoxArrowRight, PersonCircle } from "react-bootstrap-icons";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { APP_ROUTES } from "router/routes";
import Logo1 from "assets/images/Logo1.png";
import { UserHelper } from "utils";
import { useTranslate } from "hooks";
import cloudEquate from "../../../assets/images/cloud-equate.png";
import logo from "../../../assets/images/logo200.png";
import logo1n from "../../../assets/images/Logo1n.png";
import { LanguageSelector } from "components";

interface PropTypes {
  isLoggedIn: boolean;
}

export function Header({ isLoggedIn }: PropTypes) {
  const navigate = useNavigate();
  const user = UserHelper.getUserData();
  const t = useTranslate();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [scroll, setScroll] = useState(false);
  const handleLogout = () => {
    UserHelper.logoutUser();

    navigate(APP_ROUTES.HOME);
  };
  const location = useLocation();
  const IsHome = location.pathname === "/";
  const IsDashboard = location.pathname === "/dashboard";
  const IsLogin = location.pathname === "/login";
  const IsAbout = location.pathname === "/about";
  const IsContact = location.pathname === "/contact";
  const IsCompare = location.pathname === "/compare";
  const [selectedLanguage, setSelectedLanguage] = useState("English");

  // const isLoginPage = window.location.pathname === "/login";

  // // Apply a class to the body tag conditionally
  // if (isLoginPage) {
  //   document.body.classList.add("login-page");
  // } else {
  //   document.body.classList.remove("login-page");
  // }

  useEffect(() => {
    window.addEventListener("scroll", () => {
      setScroll(window.scrollY > 0);
    });
  }, []);


  return (
    <header>
      {IsHome || IsDashboard || IsAbout || IsContact || IsCompare ? (
        <Navbar
          collapseOnSelect
          fixed={"top"}
          expand="lg"
          className={`${
            // IsHome
            //   ?
            scroll ? "border-bottom bg-white" : "navbarColor"
            //: "border-bottom bg-light"
          }`}
          onToggle={(isOpen) => setIsDrawerOpen(isOpen)}
        >
          <Container>
            <Navbar.Brand
              className="logo-align"
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              {scroll ? (
                <Image
                  src={cloudEquate}
                  width="60%"
                  height="100%"
                  className=" align-top largescreen "
                  alt="Quick Pricer for SAP on Cloud"
                  onClick={() => navigate(APP_ROUTES.HOME)}
                />
              ) : (
                // : scroll && !IsHome ? (
                //   <Image
                //     src={cloudEquate}
                //     width="60%"
                //     height="100%"
                //     className="d-inline-block align-top largescreen"
                //     alt="Quick Pricer for SAP on Cloud"
                //     onClick={() => navigate(APP_ROUTES.HOME)}
                //   />
                // ) : !IsHome ? (
                //   <Image
                //     src={cloudEquate}
                //     width="60%"
                //     height="100%"
                //     className="d-inline-block align-top largescreen "
                //     alt="Quick Pricer for SAP on Cloud"
                //     onClick={() => navigate(APP_ROUTES.HOME)}
                //   />
                // )
                <Image
                  src={Logo1}
                  width="60%"
                  height="100%"
                  className="align-top largescreen "
                  alt="Quick Pricer on Cloud"
                  onClick={() => navigate(APP_ROUTES.HOME)}
                />
              )}
              {scroll ? (
                <Image
                  src={logo}
                  width="60"
                  height="100%"
                  className=" align-top smallscreen"
                  alt="Quick Pricer for SAP on Cloud"
                  onClick={() => navigate(APP_ROUTES.HOME)}
                />
              ) : (
                //  : scroll && !IsHome ? (
                //   <Image
                //     src={logo}
                //     width="60"
                //     height="100%"
                //     className="d-inline-block align-top smallscreen "
                //     alt="Quick Pricer for SAP on Cloud"
                //     onClick={() => navigate(APP_ROUTES.HOME)}
                //   />
                // ) : !IsHome ? (
                //   <Image
                //     src={logo}
                //     width="60"
                //     height="100%"
                //     className="d-inline-block align-top smallscreen"
                //     alt="Quick Pricer for SAP on Cloud"
                //     onClick={() => navigate(APP_ROUTES.HOME)}
                //   />
                // )
                <Image
                  src={logo1n}
                  width="60"
                  height="100%"
                  className="align-top smallscreen"
                  alt="Quick Pricer on Cloud"
                  onClick={() => navigate(APP_ROUTES.HOME)}
                />
              )}
            </Navbar.Brand>
            <Navbar.Toggle
              style={{
                marginRight: "50px",
                color: !scroll && IsHome ? "white" : "white",
              }}
              aria-controls="responsive-navbar-nav"
              data-target="#navbarColor02"
              className={`ml-auto ${
                !scroll && IsHome && IsAbout
                  ? ""
                  : "text-white navbar-toggle-icon"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 16 16"
                // fill={` ${!scroll && IsHome ? "#fff" : ""}`}
                fill={` ${!scroll ? "#fff" : ""}`}
                width="24"
                height="24"
              >
                {/* Your SVG path and other attributes */}
                <path
                  fillRule="evenodd"
                  d="M 2.5 11.5 A 0.5 0.5 0 0 1 3 11 h 10 a 0.5 0.5 0 0 1 0 1 H 3 a 0.5 0.5 0 0 1 -0.5 -0.5 Z m 0 -4 A 0.5 0.5 0 0 1 3 7 h 10 a 0.5 0.5 0 0 1 0 1 H 3 a 0.5 0.5 0 0 1 -0.5 -0.5 Z m 0 -4 A 0.5 0.5 0 0 1 3 3 h 10 a 0.5 0.5 0 0 1 0 1 H 3 a 0.5 0.5 0 0 1 -0.5 -0.5 Z"
                />
              </svg>
            </Navbar.Toggle>

            <Navbar.Collapse
              id="responsive-navbar-nav"
              style={{
                marginRight: "50px",
                paddingLeft: isDrawerOpen ? "50px" : 0,
              }}
            >
              <Nav className="ms-auto">
                {isLoggedIn ? (
                  <Nav.Link
                    className="link"
                    as={Link}
                    to={APP_ROUTES.DASHBOARD}
                  >
                    <span
                      className={
                        scroll
                          ? "text---white navright"
                          : !scroll && !IsHome && !IsDashboard && !IsAbout && !IsContact && !IsCompare
                          ? "text---white navright colord"
                          : "text--white navright"
                      }
                    >
                      {t("menu.dashboard")}
                    </span>
                  </Nav.Link>
                ) : (
                  <Nav.Link className="link" as={Link} to={APP_ROUTES.HOME}>
                    <span
                      className={
                        scroll
                          ? "text---white navright"
                          : !scroll && !IsHome && !IsDashboard && !IsAbout && !IsContact && !IsCompare
                          ? "text---white navright"
                          : "text--white navright"
                      }
                    >
                      {t("menu.home")}
                    </span>
                  </Nav.Link>
                )}
                <Nav.Link className="link" as={Link} to={APP_ROUTES.COMPARE}>
                  <span
                    className={
                      scroll
                        ? "text---white navright"
                        : !scroll && !IsHome && !IsDashboard && !IsAbout && !IsContact && !IsCompare
                        ? "text---white navright"
                        : "text--white navright"
                    }
                  >
                    {t("menu.find_and_compare")}
                  </span>
                </Nav.Link>
                <Nav.Link className="link" as={Link} to={APP_ROUTES.ABOUT}>
                  <span
                    className={
                      scroll
                        ? "text---white navright"
                        : !scroll && !IsHome && !IsDashboard && !IsAbout && !IsContact && !IsCompare
                        ? "text---white navright"
                        : "text--white navright"
                    }
                  >
                    {t("menu.about")}
                  </span>
                </Nav.Link>
                <Nav.Link className="link" as={Link} to={APP_ROUTES.CONTACT}>
                  <span
                    className={
                      scroll
                        ? "text---white navright"
                        : !scroll && !IsHome && !IsDashboard && !IsAbout && !IsContact && !IsCompare
                        ? "text---white navright"
                        : "text--white navright"
                    }
                  >
                    {t("menu.contact")}
                  </span>
                </Nav.Link>
              </Nav>
              {isLoggedIn ? (
                <>
                  <label
                    // className="ms-2 cursor-pointer"
                    className={`${
                      scroll ? "ms-2 cursor-pointer" : "text-white"
                    }`}
                    onClick={() => navigate(APP_ROUTES.DASHBOARD)}
                  >
                    {user.name}
                  </label>
                  <Nav>
                    <NavDropdown
                      className={`${!scroll ? "dropDownW" : "dropDownB"}`}
                      title={<div className="d-inline-block"></div>}
                      id="UseerProfileMenu"
                      // style={{ color: "white" }}
                    >
                      <NavDropdown.Item onClick={handleLogout}>
                        <BoxArrowRight size={15} /> {t("menu.logout")}
                      </NavDropdown.Item>
                    </NavDropdown>
                  </Nav>
                </>
              ) : (
                <Nav>
                  <Nav.Link
                    className={`link ${
                      !isDrawerOpen ? "backgroundd" : "background-nav"
                    }`}
                    as={Link}
                    to={APP_ROUTES.LOGIN}
                  >
                    <span
                      className={
                        !isDrawerOpen
                          ? "login_text_ankr"
                          : !scroll
                          ? "colorText"
                          : ""
                      }
                    >
                      {t("menu.login")}
                    </span>
                  </Nav.Link>
                </Nav>
              )}
            </Navbar.Collapse>
          </Container>
        </Navbar>
      ) : (
        <Navbar
          collapseOnSelect
          fixed={"top"}
          expand="lg"
          className={`${
            IsHome
              ? scroll
                ? "border-bottom bg-white"
                : "navbarColor"
              : "border-bottom bg-light"
          }`}
          onToggle={(isOpen) => setIsDrawerOpen(isOpen)}
        >
          <Navbar.Brand style={{ marginLeft: "20px", marginTop: "10px" }}>
            {scroll && IsHome ? (
              <Image
                src={cloudEquate}
                width="60%"
                height="100%"
                className="align-top largescreen "
                alt="Quick Pricer on Cloud"
                onClick={() => navigate(APP_ROUTES.HOME)}
              />
            ) : scroll && !IsHome ? (
              <Image
                src={cloudEquate}
                width="60%"
                height="100%"
                className="align-top largescreen"
                alt="Quick Pricer on Cloud"
                onClick={() => navigate(APP_ROUTES.HOME)}
              />
            ) : !IsHome ? (
              <Image
                src={cloudEquate}
                width="60%"
                height="100%"
                className="align-top largescreen "
                alt="Quick Pricer on Cloud"
                onClick={() => navigate(APP_ROUTES.HOME)}
              />
            ) : (
              <Image
                src={Logo1}
                width="60%"
                height="100%"
                className="align-top largescreen "
                alt="Quick Pricer on Cloud"
                onClick={() => navigate(APP_ROUTES.HOME)}
              />
            )}
            {scroll && IsHome ? (
              <Image
                src={logo}
                width="60%"
                height="100%"
                className="align-top smallscreen"
                alt="Quick Pricer for SAP on Cloud"
                onClick={() => navigate(APP_ROUTES.HOME)}
              />
            ) : (
              //  : scroll && !IsHome ? (
              //   <Image
              //     src={logo}
              //     width="60"
              //     height="100%"
              //     className="align-top smallscreen "
              //     alt="Quick Pricer for SAP on Cloud"
              //     onClick={() => navigate(APP_ROUTES.HOME)}
              //   />
              // )
              // : !IsHome ? (
              //   <Image
              //     src={logo}
              //     width="60"
              //     height="100%"
              //     className="align-top smallscreen"
              //     alt="Quick Pricer for SAP on Cloud"
              //     onClick={() => navigate(APP_ROUTES.HOME)}
              //   />
              // )
              <Image
                src={logo1n}
                width="60%"
                height="100%"
                className="align-top smallscreen"
                alt="Quick Pricer on Cloud"
                onClick={() => navigate(APP_ROUTES.HOME)}
              />
            )}
          </Navbar.Brand>
          <Navbar.Toggle
            style={{
              marginRight: "50px",
              color: !scroll && IsHome && IsAbout ? "white" : "white",
            }}
            aria-controls="responsive-navbar-nav"
            data-target="#navbarColor02"
            className={`ml-auto ${
              !scroll && IsHome && IsAbout
                ? ""
                : "text-white navbar-toggle-icon"
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 16 16"
              fill={` ${!scroll && IsHome ? "#fff" : ""}`}
              width="24"
              height="24"
            >
              <path
                fillRule="evenodd"
                d="M 2.5 11.5 A 0.5 0.5 0 0 1 3 11 h 10 a 0.5 0.5 0 0 1 0 1 H 3 a 0.5 0.5 0 0 1 -0.5 -0.5 Z m 0 -4 A 0.5 0.5 0 0 1 3 7 h 10 a 0.5 0.5 0 0 1 0 1 H 3 a 0.5 0.5 0 0 1 -0.5 -0.5 Z m 0 -4 A 0.5 0.5 0 0 1 3 3 h 10 a 0.5 0.5 0 0 1 0 1 H 3 a 0.5 0.5 0 0 1 -0.5 -0.5 Z"
              />
            </svg>
          </Navbar.Toggle>

          <Navbar.Collapse
            id="responsive-navbar-nav"
            style={{
              marginRight: "50px",
              paddingLeft: isDrawerOpen ? "50px" : 0,
            }}
          >
            <Nav className="ms-auto">
              {isLoggedIn ? (
                <Nav.Link
                  // className="link"

                  as={Link}
                  to={APP_ROUTES.DASHBOARD}
                >
                  <span
                    // className={`${
                    //   scroll ? "" : "text-white"
                    // }`}
                    className={
                      scroll
                        ? "text---white navright "
                        : !scroll && !IsHome && !IsAbout
                        ? "text---white navright colord"
                        : "text--white navright"
                    }
                  >
                    {t("menu.dashboard")}
                  </span>
                </Nav.Link>
              ) : (
                <Nav.Link className="link" as={Link} to={APP_ROUTES.HOME}>
                  <span
                    className={
                      scroll
                        ? "text---white navright"
                        : !scroll && !IsHome
                        ? "text---white navright"
                        : "text--white navright"
                    }
                  >
                    {t("menu.home")}
                  </span>
                </Nav.Link>
              )}
              <Nav.Link className="link" as={Link} to={APP_ROUTES.COMPARE}>
                <span
                  className={
                    scroll
                      ? "text---white navright"
                      : !scroll && !IsHome
                      ? "text---white navright"
                      : "text--white navright"
                  }
                >
                  {t("menu.find_and_compare")}
                </span>
              </Nav.Link>
              <Nav.Link className="link" as={Link} to={APP_ROUTES.ABOUT}>
                <span
                  className={
                    scroll
                      ? "text---white navright"
                      : !scroll && !IsHome
                      ? "text---white navright"
                      : "text--white navright"
                  }
                >
                  {t("menu.about")}
                </span>
              </Nav.Link>
              <Nav.Link className="link" as={Link} to={APP_ROUTES.CONTACT}>
                <span
                  className={
                    scroll
                      ? "text---white navright"
                      : !scroll && !IsHome
                      ? "text---white navright"
                      : "text--white navright"
                  }
                >
                  {t("menu.contact")}
                </span>
              </Nav.Link>
            </Nav>
            <Nav>
              <Col style={{ marginRight: "10px" }}>
                <LanguageSelector />
              </Col>
            </Nav>
            {isLoggedIn ? (
              <>
                <label
                  className="ms-2 cursor-pointer"
                  onClick={() => navigate(APP_ROUTES.DASHBOARD)}
                >
                  {user.name}
                </label>
                <Nav>
                  <NavDropdown
                    title={<div className="d-inline-block"></div>}
                    className={`${!scroll ? "dropDownW" : "dropDownB"}`}
                    id="UseerProfileMenu"
                    // style={{ color: "white" }}
                  >
                    <NavDropdown.Item
                      className={`${!scroll ? "dropDownW" : "dropDownB"}`}
                      onClick={handleLogout}
                    >
                      <BoxArrowRight size={15} /> {t("menu.logout")}
                    </NavDropdown.Item>
                  </NavDropdown>
                </Nav>
              </>
            ) : (
              <Nav>
                <Nav.Link
                  className={`link ${!isDrawerOpen ? "backgroundd" : ""}`}
                  as={Link}
                  to={APP_ROUTES.LOGIN}
                >
                  <span
                    className={
                      !isDrawerOpen
                        ? "login_text_ankr "
                        : !scroll && IsHome
                        ? "colorText"
                        : ""
                    }
                  >
                    {t("menu.login")}
                  </span>
                </Nav.Link>
              </Nav>
            )}
          </Navbar.Collapse>
        </Navbar>
      )}
    </header>
  );
}