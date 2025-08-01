import { GET_EXCLUDED_DOMAINS } from "graphql/queries";
import { Suspense, useEffect } from "react";
import { Container } from "react-bootstrap";
import { Outlet, useLocation } from "react-router-dom";

import { StorageHelper, StorageKeys, UserHelper } from "utils";
import { Loader } from "../../ui-elements/loader";
import { Footer } from "./footer";
import { Header } from "./header";
import { useLazyQuery } from "@apollo/client";
import Sidebar from "./SideBar";

export function MainLayout() {
  const isLoading = false;

  const isLoggedIn = UserHelper.isLoggedIn();

  const [getData] = useLazyQuery(GET_EXCLUDED_DOMAINS, {
    onCompleted: (data) => {
      StorageHelper.set(StorageKeys.ExcludedEmailDomains, data?.excludedDomains ?? []);
    }
  })
  const location = useLocation();

  const isHome = location.pathname === '/';

  useEffect(() => {

    if (!localStorage.hasOwnProperty("excluded_email_domain")) {
      getData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{overflow:'hidden'}}>
      <Header isLoggedIn={isLoggedIn} />
      <Suspense fallback={<Loader />}>
        <main className="flex-shrink-0">
          {/* <Container className="py-5"> */}
          {/* <Container> */}
          <Outlet />
          {/* </Container> */}
        </main>
      </Suspense>
      {/* <Footer /> */}
      {/* {!isHome && <Sidebar />} */}
      {/* {isLoading && <Loader />} */}
    </div>
  );
}
export default MainLayout;
